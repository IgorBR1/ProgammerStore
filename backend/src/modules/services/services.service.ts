
import prisma from "../../config/prisma";

interface CreateServiceData {
    name: string;
    description: string;
    priceCents: number;
}

interface UpdateServiceData {
    name?: string;
    description?: string;
    priceCents?: number;
    isActive?: boolean;
}

// Lista serviços ativos ou todos os serviços.
export async function getAllServices(includeInactive = false) {
    return prisma.service.findMany({
        where: includeInactive
            ? {}
            : { isActive: true },

        orderBy: {
            createdAt: "desc"
        }
    });
}

// Busca um serviço por ID.
export async function getServiceById(
    id: string,
    includeInactive = false
) {
    return prisma.service.findFirst({
        where: {
            id,
            ...(includeInactive ? {} : { isActive: true })
        }
    });
}

// Cadastra um novo serviço.
export async function createService(data: CreateServiceData) {
    return prisma.service.create({
        data: {
            name: data.name,
            description: data.description,
            priceCents: data.priceCents
        }
    });
}

// Atualiza os dados de um serviço.
export async function updateService(
    id: string,
    data: UpdateServiceData
) {
    return prisma.service.update({
        where: { id },
        data
    });
}

// Desativa um serviço sem excluir seu registro.
export async function deactivateService(id: string) {
    return prisma.service.update({
        where: { id },
        data: {
            isActive: false
        }
    });
}
