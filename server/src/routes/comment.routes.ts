import { Router } from "express";
import { Types } from "mongoose";
import { addTaskComment, getTaskComments } from "../controllers/comment.controller";
import { workspaceAccess } from "../middlewares/workspace.middleware";
import { Task } from "../models/task.model";
import { NotFoundError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { broadcast } from "../utils/broadcast";

const router = Router({ mergeParams: true });

router.use(
  workspaceAccess(),
  asyncHandler(async (req, _res, next) => {
    const { workspaceId, taskId } = req.params;
    const ok =
      Types.ObjectId.isValid(taskId) &&
      (await Task.exists({ _id: taskId, workspace: workspaceId }));
    if (!ok) throw new NotFoundError("Task nahi mila");
    next();
  })
);
router.get("/", getTaskComments);
router.post("/", broadcast("comment:created"), addTaskComment);

export default router;