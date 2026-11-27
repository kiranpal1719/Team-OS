import { Router } from "express";
import authRoutes from "./auth.routes";
import workspaceRoutes from "./workspace.routes";
// agar project aur task routes bhi hain toh unhe bhi yahan import rakhein

const router = Router();

router.use("/auth", authRoutes);
router.use("/workspaces", workspaceRoutes);

export default router;
