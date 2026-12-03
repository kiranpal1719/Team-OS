import { Router } from "express";
import { addTaskComment, getTaskComments } from "../controllers/comment.controller";

const router = Router({ mergeParams: true });

router.get("/", getTaskComments);
router.post("/", addTaskComment);

export default router;