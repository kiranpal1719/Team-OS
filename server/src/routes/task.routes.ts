import { Router } from "express";
import commentRoutes from "./comment.routes";
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from "../controllers/task.controller";
import { validate } from "../middlewares/validate.middleware";
import { workspaceAccess } from "../middlewares/workspace.middleware";
import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "../validations/task.validation";
import { broadcast } from "../utils/broadcast";

const router = Router({ mergeParams: true });

router.post(
  "/",
  workspaceAccess("TASK_CREATE"),
  validate(createTaskSchema),
  broadcast("task:created"),
  createTask
);
router.get("/", workspaceAccess(), validate(listTasksQuerySchema, "query"), listTasks);
router.get("/:taskId", workspaceAccess(), getTask);
router.patch(
  "/:taskId",
  workspaceAccess("TASK_EDIT"),
  validate(updateTaskSchema),
  broadcast("task:updated"),
  updateTask
);
router.use("/:taskId/comments", commentRoutes);
router.delete(
  "/:taskId",
  workspaceAccess("TASK_DELETE"),
  broadcast("task:deleted"),
  deleteTask
);

export default router;