import { Router } from "express";
import { getWorkspaceAnalytics } from "../controllers/task.controller";
import {
  changeMemberRole,
  createWorkspace,
  deleteWorkspace,
  getMembers,
  getMyWorkspaces,
  getWorkspace,
  joinWorkspace,
  removeMember,
  resetInviteCode,
  updateWorkspace,
} from "../controllers/workspace.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { workspaceAccess } from "../middlewares/workspace.middleware";
import {
  changeRoleSchema,
  createWorkspaceSchema,
  joinWorkspaceSchema,
  updateWorkspaceSchema,
} from "../validations/workspace.validation";
import projectRoutes from "./project.routes";
import taskRoutes from "./task.routes";
import { listActivities } from "../utils/activity";

const router = Router();

// Is file ke saare routes ke liye login zaroori hai
router.use(isAuthenticated);

router.post("/", validate(createWorkspaceSchema), createWorkspace);
router.get("/", getMyWorkspaces);
router.post("/join", validate(joinWorkspaceSchema), joinWorkspace); // /:workspaceId wale routes se pehle

router.get("/:workspaceId", workspaceAccess(), getWorkspace);
router.patch(
  "/:workspaceId",
  workspaceAccess("WORKSPACE_EDIT"),
  validate(updateWorkspaceSchema),
  updateWorkspace
);
router.delete("/:workspaceId", workspaceAccess("WORKSPACE_DELETE"), deleteWorkspace);
router.post(
  "/:workspaceId/invite-code/reset",
  workspaceAccess("MEMBER_INVITE"),
  resetInviteCode
);

router.get("/:workspaceId/members", workspaceAccess(), getMembers);
router.patch(
  "/:workspaceId/members/:memberId/role",
  workspaceAccess("MEMBER_ROLE_CHANGE"),
  validate(changeRoleSchema),
  changeMemberRole
);
router.delete(
  "/:workspaceId/members/:memberId",
  workspaceAccess("MEMBER_REMOVE"),
  removeMember
);

router.get("/:workspaceId/analytics", workspaceAccess(), getWorkspaceAnalytics);
router.get("/:workspaceId/activities", workspaceAccess(), listActivities);

router.use("/:workspaceId/projects", projectRoutes);
router.use("/:workspaceId/tasks", taskRoutes);

export default router;