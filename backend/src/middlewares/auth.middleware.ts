
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
    id: string;
    role: "USER" | "ADMIN";
}

export function authenticateToken(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Token de autenticação não fornecido."
        });
    }

    const token = authorization.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        console.error("JWT_SECRET não configurado.");

        return res.status(500).json({
            message: "Erro na configuração da autenticação."
        });
    }

    try {
        const decoded = jwt.verify(token, secret);

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "string" ||
            (decoded.role !== "USER" && decoded.role !== "ADMIN")
        ) {
            return res.status(401).json({
                message: "Token inválido."
            });
        }

        const authenticatedUser: TokenPayload = {
            id: decoded.id,
            role: decoded.role
        };

        res.locals.authenticatedUser = authenticatedUser;

        next();

    } catch {
        return res.status(401).json({
            message: "Token inválido ou expirado."
        });
    }
}
