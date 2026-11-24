import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProject,
  getProjectAnalytics,
  listProjects,
  updateProject,
} from "../controllers/project.controller";
import { validate } from "../middlewares/validate.middleware";
import { workspaceAccess } from "../middlewares/workspace.middleware";
import {
  createProjectSchema,
  listProjectsQuerySchema,
  updateProjectSchema,
} from "../validations/project.validation";

// mergeParams: parent route ka :workspaceId yaha bhi milega
const router = Router({ mergeParams: true });

router.post(
  "/",
  workspaceAccess("PROJECT_CREATE"),
  validate(createProjectSchema),
  createProject
);
router.get("/", workspaceAccess(), validate(listProjectsQuerySchema, "query"), listProjects);
router.get("/:projectId", workspaceAccess(), getProject);
router.get("/:projectId/analytics", workspaceAccess(), getProjectAnalytics);
router.patch(
  "/:projectId",
  workspaceAccess("PROJECT_EDIT"),
  validate(updateProjectSchema),
  updateProject
);
router.delete("/:projectId", workspaceAccess("PROJECT_DELETE"), deleteProject);

export default router;