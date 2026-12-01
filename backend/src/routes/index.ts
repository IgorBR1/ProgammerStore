
import { Router } from "express";
import prisma from "../config/prisma";
import customerRoutes from "../modules/customers/customers.routes";
import authRoutes from "../modules/auth/auth.routes";
import servicesRoutes from "../modules/services/services.routes";
import ordersRoutes from "../modules/orders/orders.routes";
import projectRequestRoutes from "../modules/projectRequests/projectRequests.routes";
import paymentRoutes from "../modules/payments/payments.routes";

const router = Router();

router.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "ProgammerStore API funcionando!"
    });
});

router.get("/database", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            status: "OK",
            message: "Conexão com PostgreSQL estabelecida!"
        });
    } catch (error) {
        console.error("Erro ao conectar ao banco:", error);

        res.status(500).json({
            status: "ERROR",
            message: "Falha na conexão com o banco de dados."
        });
    }
});

router.use("/customers", customerRoutes);
router.use("/auth", authRoutes);
router.use("/services", servicesRoutes);
router.use("/orders", ordersRoutes);
router.use("/project-requests", projectRequestRoutes);
router.use("/payments", paymentRoutes);

export default router;
