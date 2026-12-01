import { Request, Response } from "express";
import { createPayment, getPayments, syncPaymentStatus, simulatePayment } from "./payments.service";
import { isPaymentSimulationEnabled } from "./juntosEFazpayment.service";

type AuthenticatedUser = { id: string; role: "USER" | "ADMIN" };

export async function createPaymentController(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser as AuthenticatedUser;
        const { orderId, paymentMethod } = req.body;
        if (typeof orderId !== "string" || !orderId.trim()) {
            return res.status(400).json({ message: "Informe um ID de pedido válido." });
        }
        if (paymentMethod !== "PIX") {
            return res.status(400).json({ message: "Método de pagamento inválido. Utilize PIX." });
        }
        const payment = await createPayment({ orderId, customerId: user.id, paymentMethod });
        if (!payment) return res.status(404).json({ message: "Pedido não encontrado." });
        return res.status(201).json({ message: "Pagamento registrado com sucesso.", payment });
    } catch (error) {
        if (error instanceof Error) return res.status(400).json({ message: error.message });
        return res.status(500).json({ message: "Erro interno ao registrar pagamento." });
    }
}

export async function listPaymentsController(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser as AuthenticatedUser;
        const payments = await getPayments(user.id, user.role);
        return res.status(200).json({
            message: "Pagamentos listados com sucesso.",
            simulationsEnabled: user.role === "ADMIN" && isPaymentSimulationEnabled(),
            payments
        });
    } catch {
        return res.status(500).json({ message: "Erro ao buscar pagamentos." });
    }
}

export async function syncPaymentStatusController(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser as AuthenticatedUser;
        const { id } = req.params;
        if (typeof id !== "string" || !id.trim()) return res.status(400).json({ message: "ID do pagamento não informado." });
        const payment = await syncPaymentStatus(id.trim(), user.id, user.role);
        if (!payment) return res.status(404).json({ message: "Pagamento não encontrado." });
        return res.status(200).json({ message: "Status do pagamento sincronizado com sucesso.", payment });
    } catch (error) {
        return res.status(400).json({ message: error instanceof Error ? error.message : "Erro ao sincronizar pagamento." });
    }
}

export async function simulatePaymentController(req: Request, res: Response) {
    try {
        const user = res.locals.authenticatedUser as AuthenticatedUser;
        const { id } = req.params;
        const { action } = req.body;
        const allowedActions = ["approve", "decline", "cancel", "expire"] as const;
        if (typeof id !== "string" || !id.trim()) return res.status(400).json({ message: "ID do pagamento não informado." });
        if (typeof action !== "string" || !allowedActions.includes(action as typeof allowedActions[number])) {
            return res.status(400).json({ message: "Ação de simulação inválida." });
        }
        const payment = await simulatePayment(id.trim(), user.role, action as typeof allowedActions[number]);
        if (!payment) return res.status(404).json({ message: "Pagamento não encontrado." });
        return res.status(200).json({ message: "Simulação de pagamento realizada com sucesso.", payment });
    } catch (error) {
        return res.status(400).json({ message: error instanceof Error ? error.message : "Erro ao simular pagamento." });
    }
}
