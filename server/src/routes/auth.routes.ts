import { Router } from "express";
import { login, logout, me, register } from "../controllers/auth.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { loginSchema, registerSchema } from "../validations/auth.validation";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", isAuthenticated, me);

export default router;