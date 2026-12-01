
import { Request, Response } from "express";

import {
    getAllServices,
    getServiceById,
    createService as createServiceRecord,
    updateService as updateServiceRecord,
    deactivateService as deactivateServiceRecord
} from "./services.service";

const MAX_PRICE_CENTS = 2147483647;

// Listagem pública: somente serviços ativos.
export async function listServices(req: Request, res: Response) {
    try {
        const services = await getAllServices();

        return res.status(200).json({ services });

    } catch (error) {
        console.error("Erro ao listar serviços:", error);

        return res.status(500).json({
            message: "Erro interno ao listar serviços."
        });
    }
}

// Listagem administrativa: ativos e inativos.
export async function listAdminServices(
    req: Request,
    res: Response
) {
    try {
        const services = await getAllServices(true);

        return res.status(200).json({ services });

    } catch (error) {
        console.error("Erro ao listar serviços:", error);

        return res.status(500).json({
            message: "Erro interno ao listar serviços."
        });
    }
}

// Consulta pública de um serviço.
export async function showService(req: Request, res: Response) {
    try {
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const service = await getServiceById(id);

        if (!service) {
            return res.status(404).json({
                message: "Serviço não encontrado."
            });
        }

        return res.status(200).json({ service });

    } catch (error) {
        console.error("Erro ao buscar serviço:", error);

        return res.status(500).json({
            message: "Erro interno ao buscar serviço."
        });
    }
}

// Cadastro administrativo.
export async function createService(req: Request, res: Response) {
    try {
        const { name, description, priceCents } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            !Number.isInteger(priceCents) ||
            priceCents <= 0 ||
            priceCents > MAX_PRICE_CENTS
        ) {
            return res.status(400).json({
                message: "Informe nome, descrição e preço válido em centavos."
            });
        }

        const service = await createServiceRecord({
            name: name.trim(),
            description: description.trim(),
            priceCents
        });

        return res.status(201).json({
            message: "Serviço cadastrado com sucesso!",
            service
        });

    } catch (error) {
        console.error("Erro ao cadastrar serviço:", error);

        return res.status(500).json({
            message: "Erro interno ao cadastrar serviço."
        });
    }
}

// Edição administrativa.
export async function editService(req: Request, res: Response) {
    try {
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const {
            name,
            description,
            priceCents,
            isActive
        } = req.body;

        const data: {
            name?: string;
            description?: string;
            priceCents?: number;
            isActive?: boolean;
        } = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Nome inválido."
                });
            }

            data.name = name.trim();
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                !description.trim()
            ) {
                return res.status(400).json({
                    message: "Descrição inválida."
                });
            }

            data.description = description.trim();
        }

        if (priceCents !== undefined) {
            if (
                !Number.isInteger(priceCents) ||
                priceCents <= 0 ||
                priceCents > MAX_PRICE_CENTS
            ) {
                return res.status(400).json({
                    message: "Preço inválido."
                });
            }

            data.priceCents = priceCents;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "Status de ativação inválido."
                });
            }

            data.isActive = isActive;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um campo para atualizar."
            });
        }

        // Permite localizar serviços ativos e inativos.
        const existing = await getServiceById(id, true);

        if (!existing) {
            return res.status(404).json({
                message: "Serviço não encontrado."
            });
        }

        const service = await updateServiceRecord(id, data);

        return res.status(200).json({
            message: "Serviço atualizado com sucesso!",
            service
        });

    } catch (error) {
        console.error("Erro ao atualizar serviço:", error);

        return res.status(500).json({
            message: "Erro interno ao atualizar serviço."
        });
    }
}

// Desativação administrativa.
export async function removeService(req: Request, res: Response) {
    try {
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const existing = await getServiceById(id, true);

        if (!existing) {
            return res.status(404).json({
                message: "Serviço não encontrado."
            });
        }

        if (!existing.isActive) {
            return res.status(200).json({
                message: "O serviço já está desativado."
            });
        }

        await deactivateServiceRecord(id);

        return res.status(200).json({
            message: "Serviço desativado com sucesso!"
        });

    } catch (error) {
        console.error("Erro ao desativar serviço:", error);

        return res.status(500).json({
            message: "Erro interno ao desativar serviço."
        });
    }
}
