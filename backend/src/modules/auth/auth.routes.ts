
import { Router } from "express";
import {
    authenticate,
    getAuthenticatedUser
} from "./auth.controller";
import { authenticateToken } from "../../middlewares/auth.middleware";
import { authorizeRole } from "../../middlewares/authorize.middleware";


const router = Router();

router.post("/login", authenticate);

router.get("/me", authenticateToken, getAuthenticatedUser);


export default router;
