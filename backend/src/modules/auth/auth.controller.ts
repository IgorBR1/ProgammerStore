
import { Request, Response } from "express";
import { login } from "./auth.service";

import prisma from "../../config/prisma";

export async function authenticate(req: Request, res: Response) {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "E-mail e senha são obrigatórios."
            });
        }

        const result = await login(
            email.trim().toLowerCase(),
            password
        );

        return res.status(200).json({
            message: "Login realizado com sucesso!",
            ...result
        });

    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "E-mail ou senha inválidos."
        ) {
            return res.status(401).json({
                message: error.message
            });
        }

        console.error("Erro no login:", error);

        return res.status(500).json({
            message: "Erro interno ao realizar login."
        });
    }
}

export async function getAuthenticatedUser(req: Request, res: Response) {
    try {
        const { id } = res.locals.authenticatedUser;

        const customer = await prisma.customer.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            }
        });

        if (!customer) {
            return res.status(404).json({
                message: "Cliente não encontrado."
            });
        }

        return res.status(200).json({ customer });

    } catch (error) {
        console.error("Erro ao buscar usuário:", error);

        return res.status(500).json({
            message: "Erro interno ao buscar usuário."
        });
    }
}

