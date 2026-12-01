
import prisma from "../../config/prisma";
import { OrderType , OrderStatus} from "@prisma/client";

interface CreateOrderItemData {
    serviceId: string;
    quantity: number;
}

interface CreateOrderData {
    customerId: string;
    items: CreateOrderItemData[];
}

export async function createOrder(data: CreateOrderData) {
    if (data.items.length === 0) {
        throw new Error("O pedido precisa ter pelo menos um serviço.");
    }

    const serviceIds = data.items.map(item => item.serviceId);

    const services = await prisma.service.findMany({
        where: {
            id: {
                in: serviceIds
            },
            isActive: true
        }
    });

    if (services.length !== new Set(serviceIds).size) {
        throw new Error("Um ou mais serviços não existem ou estão inativos.");
    }

    const orderItems = data.items.map(item => {
        const service = services.find(
            current => current.id === item.serviceId
        );

        if (!service) {
            throw new Error("Serviço não encontrado.");
        }

        return {
            serviceId: service.id,
            serviceName: service.name,
            quantity: item.quantity,
            unitPriceCents: service.priceCents
        };
    });

    const totalCents = orderItems.reduce(
        (total, item) => total + item.unitPriceCents * item.quantity,
        0
    );

    return prisma.order.create({
        data: {
            type: OrderType.CATALOG,
            status: "PENDING",
            totalCents,
            customerId: data.customerId,
            items: {
                create: orderItems
            }
        },
        include: {
            items: true
        }
    });
}


export async function getAllOrders(
    customerId: string,
    role: "USER" | "ADMIN"
) {
    return prisma.order.findMany({
        where: role === "ADMIN" ? {} : { customerId },

        include: {
            items: true,

            projectRequest: {
                select: {
                    id: true,
                    title: true,
                    description: true
                }
            },

            customer: role === "ADMIN"
                ? {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
                : false
        },

        orderBy: {
            createdAt: "desc"
        }
    });
}


export async function getOrderById(
    orderId: string,
    customerId: string,
    role: "USER" | "ADMIN"
) {
    return prisma.order.findFirst({
        where: {
            id: orderId,
            ...(role === "ADMIN" ? {} : { customerId })
        },

        include: {
            items: true,

            projectRequest: {
                select: {
                    id: true,
                    title: true,
                    description: true
                }
            },

            customer: role === "ADMIN"
                ? {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
                : false
        }
    });
}


export async function updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus
) {
    const order = await prisma.order.findUnique({
        where: { id: orderId }
    });

    if (!order) {
        return null;
    }

    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
        PENDING: ["AWAITING_PAYMENT", "CANCELLED"],
        AWAITING_PAYMENT: ["CANCELLED"],
        PAID: ["IN_PROGRESS"],
        IN_PROGRESS: ["COMPLETED"],
        COMPLETED: [],
        CANCELLED: []
    };

    const allowedStatuses = allowedTransitions[order.status];

    if (!allowedStatuses.includes(newStatus)) {
        throw new Error(
            `Não é possível alterar o pedido de ${order.status} para ${newStatus}.`
        );
    }

    return prisma.$transaction(async (transaction) => {
        const result = await transaction.order.updateMany({
            where: {
                id: orderId,
                status: order.status
            },

            data: {
                status: newStatus
            }
        });

        if (result.count === 0) {
            throw new Error(
                "Não é possível alterar o pedido porque seu status foi modificado. Atualize a listagem."
            );
        }

        return transaction.order.findUnique({
            where: {
                id: orderId
            },

            include: {
                items: true,

                projectRequest: {
                    select: {
                        id: true,
                        title: true,
                        description: true
                    }
                },

                customer: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });
    });
}
