
import { Router } from "express";

import {
    createService,
    editService,
    listServices,
    listAdminServices,
    removeService,
    showService
} from "./services.controller";

import { authenticateToken } from "../../middlewares/auth.middleware";
import { authorizeRole } from "../../middlewares/authorize.middleware";

const router = Router();

// Rotas públicas.
router.get("/", listServices);

// Listagem exclusiva do administrador.
router.get(
    "/admin",
    authenticateToken,
    authorizeRole("ADMIN"),
    listAdminServices
);

router.get("/:id", showService);

// Operações administrativas.
router.post(
    "/",
    authenticateToken,
    authorizeRole("ADMIN"),
    createService
);

router.put(
    "/:id",
    authenticateToken,
    authorizeRole("ADMIN"),
    editService
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRole("ADMIN"),
    removeService
);

export default router;
