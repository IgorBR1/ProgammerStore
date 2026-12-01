
import { Request, Response } from "express";
import { createCustomer } from "./customers.service";

export async function register(req: Request, res: Response) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Nome, e-mail e senha são obrigatórios."
            });
        }

        if (typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                message: "Os dados enviados são inválidos."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "A senha deve ter pelo menos 8 caracteres."
            });
        }

        const customer = await createCustomer({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password
        });

        return res.status(201).json({
            message: "Cliente cadastrado com sucesso!",
            customer
        });

    } catch (error) {
        if (error instanceof Error &&
            error.message === "Este e-mail já está cadastrado.") {
            return res.status(409).json({
                message: error.message
            });
        }

        console.error("Erro ao cadastrar cliente:", error);

        return res.status(500).json({
            message: "Erro interno ao cadastrar cliente."
        });
    }
}
