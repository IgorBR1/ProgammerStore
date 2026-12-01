
import bcrypt from "bcrypt";
import prisma from "../../config/prisma";

interface CreateCustomerData {
    name: string;
    email: string;
    password: string;
}

export async function createCustomer(data: CreateCustomerData) {
    const existingCustomer = await prisma.customer.findUnique({
        where: {
            email: data.email
        }
    });

    if (existingCustomer) {
        throw new Error("Este e-mail já está cadastrado.");
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const customer = await prisma.customer.create({
        data: {
            name: data.name,
            email: data.email,
            passwordHash
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
        }
    });

    return customer;
}
