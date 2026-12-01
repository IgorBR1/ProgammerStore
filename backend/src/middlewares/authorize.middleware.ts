
import { Request, Response, NextFunction } from "express";

type UserRole = "USER" | "ADMIN";

export function authorizeRole(requiredRole: UserRole) {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = res.locals.authenticatedUser as
            { id: string; role: UserRole } | undefined;

        if (!user) {
            return res.status(401).json({
                message: "Usuário não autenticado."
            });
        }

        if (user.role !== requiredRole) {
            return res.status(403).json({
                message: "Você não tem permissão para acessar este recurso."
            });
        }

        next();
    };
}
