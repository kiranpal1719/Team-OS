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

const router = Router({ mergeParams: true });

router.post("/", workspaceAccess("TASK_CREATE"), validate(createTaskSchema), createTask);
router.get("/", workspaceAccess(), validate(listTasksQuerySchema, "query"), listTasks);
router.get("/:taskId", workspaceAccess(), getTask);
router.patch(
  "/:taskId",
  workspaceAccess("TASK_EDIT"),
  validate(updateTaskSchema),
  updateTask
);
router.use("/:taskId/comments", commentRoutes);
router.delete("/:taskId", workspaceAccess("TASK_DELETE"), deleteTask);

export default router;