
import { Request, Response } from "express";
import { getAllOrders, getOrderById, updateOrderStatus, createOrder } from "./orders.service";
import { OrderStatus } from "@prisma/client";

export async function createOrderController(
    req: Request,
    res: Response
) {
    try {
        const customerId = res.locals.authenticatedUser?.id;
        const { items } = req.body;

        if (!customerId) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um serviço no pedido."
            });
        }

        const validItems = items.every((item: any) =>
            item &&
            typeof item.serviceId === "string" &&
            item.serviceId.trim() !== "" &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );

        if (!validItems) {
            return res.status(400).json({
                message: "Os itens do pedido possuem dados inválidos."
            });
        }

        const order = await createOrder({
            customerId,
            items
        });

        return res.status(201).json({
            message: "Pedido criado com sucesso!",
            order
        });

    } catch (error) {
        console.error("Erro ao criar pedido:", error);

        if (error instanceof Error) {
            if (
                error.message ===
                "Um ou mais serviços não existem ou estão inativos."
            ) {
                return res.status(400).json({
                    message: error.message
                });
            }

            if (
                error.message ===
                "O pedido precisa ter pelo menos um serviço."
            ) {
                return res.status(400).json({
                    message: error.message
                });
            }
        }

        return res.status(500).json({
            message: "Erro interno ao criar pedido."
        });
    }
}

export async function listOrders(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser;

        if (!user) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        const orders = await getAllOrders(user.id, user.role);

        return res.status(200).json({
            message: "Pedidos encontrados com sucesso!",
            orders
        });
    } catch (error) {
        console.error("Erro ao listar pedidos:", error);

        return res.status(500).json({
            message: "Erro interno ao listar pedidos."
        });
    }
}

export async function showOrder(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser;

        if (!user) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        const orderId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const order = await getOrderById(
            orderId,
            user.id,
            user.role
        );

        if (!order) {
            return res.status(404).json({
                message: "Pedido não encontrado."
            });
        }

        return res.status(200).json({
            message: "Pedido encontrado com sucesso!",
            order
        });
    } catch (error) {
        console.error("Erro ao consultar pedido:", error);

        return res.status(500).json({
            message: "Erro interno ao consultar pedido."
        });
    }
}

export async function changeOrderStatus(req: Request, res: Response) {
    try {
        const orderId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const { status } = req.body;

        const validStatuses = [
            "PENDING",
            "AWAITING_PAYMENT",
            "PAID",
            "IN_PROGRESS",
            "COMPLETED",
            "CANCELLED"
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Status do pedido inválido."
            });
        }
        if (status === "PAID") {
    return res.status(403).json({
        message: "O status PAID só pode ser definido após a confirmação do pagamento."
    });
}

        const order = await updateOrderStatus(
            orderId,
            status as OrderStatus
        );

        if (!order) {
            return res.status(404).json({
                message: "Pedido não encontrado."
            });
        }

        return res.status(200).json({
            message: "Status do pedido atualizado com sucesso!",
            order
        });
    } catch (error) {
    console.error("Erro ao atualizar pedido:", error);

    if (error instanceof Error && error.message.startsWith("Não é possível alterar")) {
        return res.status(400).json({
            message: error.message
        });
    }

    return res.status(500).json({
        message: "Erro interno ao atualizar pedido."
    });
}
}
