import prisma from "../../config/prisma";
import {
    PaymentProvider,
    PaymentStatus
} from "@prisma/client";

import {
    createGatewayPixPayment,
    getGatewayPayment,
    simulateGatewayPaymentAction,
    isPaymentSimulationEnabled
} from "./juntosEFazpayment.service";

interface CreatePaymentData {
    orderId: string;
    customerId: string;
    paymentMethod: string;
}

export async function createPayment(data: CreatePaymentData) {
    // Busca o pedido pertencente ao cliente
    const order = await prisma.order.findFirst({
        where: {
            id: data.orderId,
            customerId: data.customerId
        }
    });

    if (!order) {
        return null;
    }

    // Verifica se o pedido pode receber pagamento
    if (
        order.status !== "PENDING" &&
        order.status !== "AWAITING_PAYMENT"
    ) {
        throw new Error(
            "Este pedido não está disponível para pagamento."
        );
    }

    // Verifica se já existe pagamento pendente
    const pendingPayment = await prisma.payment.findFirst({
        where: {
            orderId: order.id,
            status: PaymentStatus.PENDING
        }
    });

    if (pendingPayment) {
        throw new Error(
            "Este pedido já possui um pagamento pendente."
        );
    }

    // Cria o pagamento local e atualiza o pedido
    const payment = await prisma.$transaction(async (transaction) => {
        const newPayment = await transaction.payment.create({
            data: {
                provider: PaymentProvider.JUNTOS_SE_FAZ,
                amountCents: order.totalCents,
                paymentMethod: data.paymentMethod,
                status: PaymentStatus.PENDING,
                orderId: order.id
            }
        });

        if (order.status === "PENDING") {
            await transaction.order.update({
                where: {
                    id: order.id
                },
                data: {
                    status: "AWAITING_PAYMENT"
                }
            });
        }

        return newPayment;
    });

    try {
        // Envia solicitação para o gateway
        const gatewayPayment = await createGatewayPixPayment({
            amountCents: order.totalCents,
            reference: payment.id
        });

        // Confere se o gateway retornou um identificador
        if (!gatewayPayment.id) {
            throw new Error(
                "O gateway não retornou um identificador válido."
            );
        }

        // Atualiza o pagamento com os dados do gateway
        return await prisma.payment.update({
            where: {
                id: payment.id
            },
            data: {
                externalId: gatewayPayment.id,
                pixCode: gatewayPayment.pix_code ?? null,
                gatewayStatus: gatewayPayment.status,
                simulated: gatewayPayment.simulated
            }
        });

    } catch (error) {
        // Marca o pagamento como FAILED em caso de falha
        await prisma.payment.update({
            where: {
                id: payment.id
            },
            data: {
                status: PaymentStatus.FAILED
            }
        });

        throw error;
    }
}

export async function getPayments(customerId: string, role: "USER" | "ADMIN") {
    return prisma.payment.findMany({
        where: role === "ADMIN" ? {} : { order: { customerId } },
        include: {
            order: {
                include: {
                    items: true,
                    projectRequest: { select: { id: true, title: true, description: true } },
                    customer: role === "ADMIN" ? { select: { id: true, name: true, email: true } } : false
                }
            }
        },
        orderBy: { createdAt: "desc" }
    });
}

export async function syncPaymentStatus(
    paymentId: string,
    customerId: string,
    role: "USER" | "ADMIN"
) {
    // Busca o pagamento respeitando as permissões
    const payment = await prisma.payment.findFirst({
        where: role === "ADMIN"
            ? {
                id: paymentId
            }
            : {
                id: paymentId,
                order: {
                    customerId
                }
            },
        include: {
            order: true
        }
    });

    if (!payment) {
        return null;
    }

    if (!payment.externalId) {
        throw new Error(
            "Este pagamento não possui identificador no gateway."
        );
    }

    // Pagamentos que já saíram de PENDING não podem regredir
    if (payment.status !== PaymentStatus.PENDING) {
        return payment;
    }

    // Consulta o status no gateway
    const gatewayPayment = await getGatewayPayment(
        payment.externalId
    );

    if (gatewayPayment.id !== payment.externalId) {
        throw new Error(
            "O identificador retornado pelo gateway não corresponde ao pagamento."
        );
    }

    // Converte o status do gateway para o status local
    let newStatus: PaymentStatus;

    switch (gatewayPayment.status) {
        case "pending":
            newStatus = PaymentStatus.PENDING;
            break;

        case "approved":
            newStatus = PaymentStatus.APPROVED;
            break;

        case "declined":
            newStatus = PaymentStatus.DECLINED;
            break;

        case "failed":
            newStatus = PaymentStatus.FAILED;
            break;

        case "cancelled":
            newStatus = PaymentStatus.CANCELLED;
            break;

        case "expired":
            newStatus = PaymentStatus.EXPIRED;
            break;

        default:
            throw new Error(
                "Status de pagamento não reconhecido pelo sistema."
            );
    }

    if (typeof gatewayPayment.simulated !== "boolean") {
        throw new Error("Indicador de simulação inválido no gateway.");
    }
    if (newStatus === PaymentStatus.APPROVED && gatewayPayment.simulated && !isPaymentSimulationEnabled()) {
        throw new Error("A aprovação de pagamentos simulados não é permitida neste ambiente.");
    }

    // Atualiza somente se o pagamento ainda estiver PENDING
    return prisma.$transaction(async (transaction) => {
        const updateResult = await transaction.payment.updateMany({
            where: {
                id: payment.id,
                status: PaymentStatus.PENDING
            },
            data: {
                status: newStatus,
                gatewayStatus: gatewayPayment.status,
                pixCode: gatewayPayment.pix_code ?? payment.pixCode,
                simulated: gatewayPayment.simulated
            }
        });

        // Busca o pagamento atualizado
        const updatedPayment = await transaction.payment.findUnique({
            where: {
                id: payment.id
            },
            include: {
                order: true
            }
        });

        if (!updatedPayment) {
            throw new Error(
                "Pagamento não encontrado durante a sincronização."
            );
        }

        // Confirma o pedido após aprovação válida do gateway
        if (
            updateResult.count > 0 &&
            newStatus === PaymentStatus.APPROVED &&
            (gatewayPayment.simulated === false ||
                (gatewayPayment.simulated === true && isPaymentSimulationEnabled()))
        ) {
            await transaction.order.updateMany({
                where: {
                    id: payment.orderId,
                    status: "AWAITING_PAYMENT"
                },
                data: {
                    status: "PAID"
                }
            });
        }

        // Cancela o pedido quando o gateway confirma o cancelamento
        if (
            updateResult.count > 0 &&
            newStatus === PaymentStatus.CANCELLED
        ) {
            await transaction.order.updateMany({
                where: {
                    id: payment.orderId,
                    status: "AWAITING_PAYMENT"
                },
                data: {
                    status: "CANCELLED"
                }
            });
        }

        // Retorna os dados finais atualizados
        return transaction.payment.findUnique({
            where: {
                id: payment.id
            },
            include: {
                order: true
            }
        });
    });
}


export async function simulatePayment(
    paymentId: string,
    role: "USER" | "ADMIN",
    action: "approve" | "decline" | "cancel" | "expire"
) {
    // Somente administradores podem simular pagamentos
    if (role !== "ADMIN") {
        throw new Error(
            "Apenas administradores podem simular pagamentos."
        );
    }

    // Busca o pagamento e seu pedido
    const payment = await prisma.payment.findUnique({
        where: {
            id: paymentId
        },
        include: {
            order: true
        }
    });

    if (!payment) {
        return null;
    }

    if (!payment.externalId) {
        throw new Error(
            "Este pagamento não possui identificador no gateway."
        );
    }

    // Somente pagamentos pendentes podem ser simulados
    if (payment.status !== PaymentStatus.PENDING) {
        throw new Error(
            "Somente pagamentos pendentes podem ser simulados."
        );
    }

    if (payment.simulated !== true) {
        throw new Error("Somente pagamentos simulados podem receber ações de simulação.");
    }
    if (payment.order.status !== "AWAITING_PAYMENT") {
        throw new Error("O pedido não está aguardando pagamento.");
    }

    // Solicita a ação ao gateway
    const gatewayPayment = await simulateGatewayPaymentAction(
        payment.externalId,
        action
    );

    // Converte o status recebido para o enum do Prisma
    const statusMap: Record<string, PaymentStatus> = {
        pending: PaymentStatus.PENDING,
        approved: PaymentStatus.APPROVED,
        declined: PaymentStatus.DECLINED,
        failed: PaymentStatus.FAILED,
        cancelled: PaymentStatus.CANCELLED,
        expired: PaymentStatus.EXPIRED
    };

    const newStatus = statusMap[gatewayPayment.status];

    if (!newStatus) {
        throw new Error(
            "Status retornado pelo gateway não reconhecido."
        );
    }

    // Persiste o resultado no banco
    return prisma.$transaction(async (transaction) => {
        const updateResult = await transaction.payment.updateMany({
            where: {
                id: payment.id,
                status: PaymentStatus.PENDING
            },
            data: {
                status: newStatus,
                gatewayStatus: gatewayPayment.status,
                simulated: gatewayPayment.simulated,
                pixCode: gatewayPayment.pix_code ?? payment.pixCode
            }
        });

        // Busca o pagamento atualizado
        const updatedPayment = await transaction.payment.findUnique({
            where: {
                id: payment.id
            },
            include: {
                order: true
            }
        });

        if (!updatedPayment) {
            throw new Error(
                "Não foi possível recuperar o pagamento atualizado."
            );
        }

        // Atualiza o pedido quando o pagamento for aprovado
        if (
            updateResult.count > 0 &&
            newStatus === PaymentStatus.APPROVED
        ) {
            await transaction.order.updateMany({
                where: {
                    id: payment.orderId,
                    status: "AWAITING_PAYMENT"
                },
                data: {
                    status: "PAID"
                }
            });
        }

        // Cancela o pedido quando a ação for cancelamento
        if (
            updateResult.count > 0 &&
            newStatus === PaymentStatus.CANCELLED
        ) {
            await transaction.order.updateMany({
                where: {
                    id: payment.orderId,
                    status: "AWAITING_PAYMENT"
                },
                data: {
                    status: "CANCELLED"
                }
            });
        }

        return transaction.payment.findUnique({
            where: {
                id: payment.id
            },
            include: {
                order: true
            }
        });
    });
}