
import { Router } from "express";
import {
    createOrderController,
    listOrders,
    showOrder
} from "./orders.controller";

import { authenticateToken } from "../../middlewares/auth.middleware";
import { authorizeRole } from "../../middlewares/authorize.middleware";
import { changeOrderStatus } from "./orders.controller";


const router = Router();

// Todas as operações exigem autenticação
router.post("/", authenticateToken, createOrderController);
router.get("/", authenticateToken, listOrders);
router.get("/:id", authenticateToken, showOrder);
router.patch(
    "/:id/status",
    authenticateToken,
    authorizeRole("ADMIN"),
    changeOrderStatus
);
export default router;
