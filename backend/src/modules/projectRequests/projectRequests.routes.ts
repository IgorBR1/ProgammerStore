
import { Router } from "express";

import {
    createProjectRequestController,
    listProjectRequests,
    showProjectRequest,
    reviewProjectRequest,
    respondToProjectRequestController,
    convertProjectRequestController
} from "./projectRequests.controller";

import { authorizeRole } from "../../middlewares/authorize.middleware";
import { authenticateToken } from "../../middlewares/auth.middleware";

const router = Router();

// Criar solicitação
router.post(
    "/",
    authenticateToken,
    createProjectRequestController
);

// Listar solicitações
router.get(
    "/",
    authenticateToken,
    listProjectRequests
);

// Consultar solicitação
router.get(
    "/:id",
    authenticateToken,
    showProjectRequest
);

// Analisar solicitação e enviar orçamento (ADMIN)
router.patch(
    "/:id/review",
    authenticateToken,
    authorizeRole("ADMIN"),
    reviewProjectRequest
);

// Aceitar ou rejeitar orçamento
router.patch(
    "/:id/respond",
    authenticateToken,
    respondToProjectRequestController
);

// Converter solicitação em pedido (ADMIN)
router.post(
    "/:id/convert",
    authenticateToken,
    authorizeRole("ADMIN"),
    convertProjectRequestController
);

export default router;
