
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma";

export async function login(email: string, password: string) {
    const customer = await prisma.customer.findUnique({
        where: {
            email
        }
    });

    if (!customer) {
        throw new Error("E-mail ou senha inválidos.");
    }

    const passwordMatches = await bcrypt.compare(
        password,
        customer.passwordHash
    );

    if (!passwordMatches) {
        throw new Error("E-mail ou senha inválidos.");
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET não configurado.");
    }

    const token = jwt.sign(
        {
            id: customer.id,
            role: customer.role
        },
        secret,
        {
            expiresIn: "1d"
        }
    );

    return {
        token,
        customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            role: customer.role
        }
    };
}
