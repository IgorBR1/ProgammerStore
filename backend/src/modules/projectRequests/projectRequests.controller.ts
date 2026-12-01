
import { Request, Response } from "express";

import {
    createProjectRequest,
    getProjectRequests,
    getProjectRequestById,
    respondToProjectRequest,
    convertProjectRequestToOrder
} from "./projectRequests.service";

import { ProjectRequestStatus } from "@prisma/client";
import { updateProjectRequestReview } from "./projectRequests.service";

// Criar solicitação
export async function createProjectRequestController(
    req: Request,
    res: Response
) {
    try {
        const customerId = res.locals.authenticatedUser?.id;

        const {
            title,
            description,
            requirements,
            budgetCents
        } = req.body;

        if (!customerId) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        if (
            typeof title !== "string" ||
            title.trim() === "" ||
            typeof description !== "string" ||
            description.trim() === ""
        ) {
            return res.status(400).json({
                message: "Título e descrição são obrigatórios."
            });
        }

        if (
            requirements !== undefined &&
            typeof requirements !== "string"
        ) {
            return res.status(400).json({
                message: "Os requisitos devem ser um texto."
            });
        }

        if (
            budgetCents !== undefined &&
            (!Number.isInteger(budgetCents) || budgetCents <= 0)
        ) {
            return res.status(400).json({
                message: "O orçamento deve ser um valor inteiro positivo em centavos."
            });
        }

        const projectRequest = await createProjectRequest({
            customerId,
            title: title.trim(),
            description: description.trim(),
            requirements: requirements?.trim(),
            budgetCents
        });

        return res.status(201).json({
            message: "Solicitação enviada com sucesso!",
            projectRequest
        });
    } catch (error) {
        console.error("Erro ao criar solicitação:", error);

        return res.status(500).json({
            message: "Erro interno ao criar solicitação."
        });
    }
}

// Listar solicitações
export async function listProjectRequests(
    req: Request,
    res: Response
) {
    try {
        const user = res.locals.authenticatedUser;

        if (!user) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        const requests = await getProjectRequests(
            user.id,
            user.role
        );

        return res.status(200).json({
            message: "Solicitações encontradas com sucesso!",
            requests
        });
    } catch (error) {
        console.error("Erro ao listar solicitações:", error);

        return res.status(500).json({
            message: "Erro interno ao listar solicitações."
        });
    }
}

// Consultar solicitação por ID
export async function showProjectRequest(
    req: Request,
    res: Response
) {
    try {
        const user = res.locals.authenticatedUser;

        if (!user) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        const requestId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const projectRequest = await getProjectRequestById(
            requestId,
            user.id,
            user.role
        );

        if (!projectRequest) {
            return res.status(404).json({
                message: "Solicitação não encontrada."
            });
        }

        return res.status(200).json({
            message: "Solicitação encontrada com sucesso!",
            projectRequest
        });
    } catch (error) {
        console.error("Erro ao consultar solicitação:", error);

        return res.status(500).json({
            message: "Erro interno ao consultar solicitação."
        });
    }
}

export async function reviewProjectRequest(
    req: Request,
    res: Response
) {
    try {
        const requestId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const { status, quotedPriceCents } = req.body;

        if (status !== "IN_REVIEW" && status !== "QUOTED") {
            return res.status(400).json({
                message: "Status de análise inválido."
            });
        }

        if (
            status === "QUOTED" &&
            (!Number.isInteger(quotedPriceCents) || quotedPriceCents <= 0)
        ) {
            return res.status(400).json({
                message: "Informe um orçamento válido em centavos."
            });
        }

        const projectRequest = await updateProjectRequestReview(
            requestId,
            status as ProjectRequestStatus,
            quotedPriceCents
        );

        if (!projectRequest) {
            return res.status(404).json({
                message: "Solicitação não encontrada."
            });
        }

        return res.status(200).json({
            message: "Solicitação atualizada com sucesso!",
            projectRequest
        });
    } catch (error) {
        console.error("Erro ao analisar solicitação:", error);

        if (
            error instanceof Error &&
            error.message.startsWith("Não é possível alterar")
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Erro interno ao analisar solicitação."
        });
    }
}

export async function respondToProjectRequestController(
    req: Request,
    res: Response
) {
    try {
        const customerId = res.locals.authenticatedUser?.id;

        if (!customerId) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        const requestId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const { status } = req.body;

        if (status !== "ACCEPTED" && status !== "REJECTED") {
            return res.status(400).json({
                message: "Resposta inválida. Utilize ACCEPTED ou REJECTED."
            });
        }

        const projectRequest = await respondToProjectRequest(
            requestId,
            customerId,
            status
        );

        if (!projectRequest) {
            return res.status(404).json({
                message: "Solicitação não encontrada."
            });
        }

        return res.status(200).json({
            message: status === "ACCEPTED"
                ? "Orçamento aceito com sucesso!"
                : "Orçamento rejeitado com sucesso!",
            projectRequest
        });
    } catch (error) {
        console.error("Erro ao responder orçamento:", error);

        if (
            error instanceof Error &&
            error.message.startsWith("Só é possível responder")
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Erro interno ao responder orçamento."
        });
    }
}

export async function convertProjectRequestController(
    req: Request,
    res: Response
) {
    try {
        const requestId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const order = await convertProjectRequestToOrder(requestId);

        if (!order) {
            return res.status(404).json({
                message: "Solicitação não encontrada."
            });
        }

        return res.status(201).json({
            message: "Solicitação convertida em pedido com sucesso!",
            order
        });

    } catch (error) {
        console.error("Erro ao converter solicitação:", error);

        if (
            error instanceof Error &&
            (
                error.message.startsWith("Somente solicitações") ||
                error.message.startsWith("A solicitação") ||
                error.message.startsWith("Esta solicitação")
            )
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Erro interno ao converter solicitação."
        });
    }
}

