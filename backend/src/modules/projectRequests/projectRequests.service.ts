
import prisma from "../../config/prisma";

import { ProjectRequestStatus } from "@prisma/client";


interface CreateProjectRequestData {
    customerId: string;
    title: string;
    description: string;
    requirements?: string;
    budgetCents?: number;
}

export async function createProjectRequest(data: CreateProjectRequestData) {
    return prisma.projectRequest.create({
        data: {
            customerId: data.customerId,
            title: data.title,
            description: data.description,
            requirements: data.requirements,
            budgetCents: data.budgetCents,
            status: "SUBMITTED"
        }
    });
}

export async function getProjectRequests(
    customerId: string,
    role: "USER" | "ADMIN"
) {
    return prisma.projectRequest.findMany({
        where: role === "ADMIN" ? {} : { customerId },
        orderBy: {
            createdAt: "desc"
        }
    });
}

export async function getProjectRequestById(
    requestId: string,
    customerId: string,
    role: "USER" | "ADMIN"
) {
    return prisma.projectRequest.findFirst({
        where: {
            id: requestId,
            ...(role === "ADMIN" ? {} : { customerId })
        }
    });
}

export async function updateProjectRequestReview(
    requestId: string,
    status: ProjectRequestStatus,
    quotedPriceCents?: number
) {
    const request = await prisma.projectRequest.findUnique({
        where: { id: requestId }
    });

    if (!request) {
        return null;
    }

    const allowedTransitions: Record<
        ProjectRequestStatus,
        ProjectRequestStatus[]
    > = {
        SUBMITTED: ["IN_REVIEW"],
        IN_REVIEW: ["QUOTED"],
        QUOTED: [],
        ACCEPTED: [],
        REJECTED: [],
        CONVERTED: []
    };

    if (!allowedTransitions[request.status].includes(status)) {
        throw new Error(
            `Não é possível alterar a solicitação de ${request.status} para ${status}.`
        );
    }

    return prisma.projectRequest.update({
        where: { id: requestId },
        data: {
            status,
            ...(status === "QUOTED" ? { quotedPriceCents } : {})
        }
    });
}


export async function respondToProjectRequest(
    requestId: string,
    customerId: string,
    status: "ACCEPTED" | "REJECTED"
) {
    const request = await prisma.projectRequest.findFirst({
        where: {
            id: requestId,
            customerId
        }
    });

    if (!request) {
        return null;
    }

    if (request.status !== "QUOTED") {
        throw new Error(
            "Só é possível responder a uma solicitação que recebeu orçamento."
        );
    }

    return prisma.projectRequest.update({
        where: { id: requestId },
        data: { status }
    });
}

export async function convertProjectRequestToOrder(requestId: string) {
    return prisma.$transaction(async (transaction) => {
        // Busca a solicitação
        const request = await transaction.projectRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) {
            return null;
        }

        // Verifica se o orçamento foi aceito
        if (request.status !== "ACCEPTED") {
            throw new Error(
                "Somente solicitações com orçamento aceito podem ser convertidas."
            );
        }

        // Verifica se existe um orçamento válido
        if (
            request.quotedPriceCents === null ||
            request.quotedPriceCents <= 0
        ) {
            throw new Error(
                "A solicitação não possui um orçamento válido."
            );
        }

        // Atualiza o status de forma condicional
        const updated = await transaction.projectRequest.updateMany({
            where: {
                id: requestId,
                status: "ACCEPTED"
            },
            data: {
                status: "CONVERTED"
            }
        });

        if (updated.count !== 1) {
            throw new Error(
                "Esta solicitação já foi convertida ou não está mais disponível."
            );
        }

        // Cria o pedido personalizado
        const order = await transaction.order.create({
            data: {
                type: "CUSTOM_PROJECT",
                status: "PENDING",
                totalCents: request.quotedPriceCents,
                customerId: request.customerId,
                projectRequestId: request.id
            },
            include: {
                projectRequest: true,
                items: true
            }
        });

        return order;
    });
}