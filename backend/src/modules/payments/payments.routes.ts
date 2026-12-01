import { Router } from "express";

import {
    createPaymentController,
    listPaymentsController,
    syncPaymentStatusController,
    simulatePaymentController
} from "./payments.controller";

import { authenticateToken } from "../../middlewares/auth.middleware";
import { authorizeRole } from "../../middlewares/authorize.middleware";

const router = Router();

// Criar pagamento
router.post(
    "/",
    authenticateToken,
    createPaymentController
);

// Listar pagamentos
router.get(
    "/",
    authenticateToken,
    listPaymentsController
);

// Sincronizar status do pagamento
router.get(
    "/:id/sync",
    authenticateToken,
    syncPaymentStatusController
);

// Simular pagamento (somente ADMIN)
router.post(
    "/:id/simulate",
    authenticateToken,
    authorizeRole("ADMIN"),
    simulatePaymentController
);

export default router;