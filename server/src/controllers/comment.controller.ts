import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Comment } from "../models/comment.model";
import { Member } from "../models/member.model";
import { Notification } from "../models/notification.model";
import { Task } from "../models/task.model";
import { Workspace } from "../models/workspace.model";

function getUserId(req: Request): string | undefined {
  const anyReq = req as Request & {
    user?: { _id?: string; id?: string; name?: string };
    userId?: string;
  };
  return anyReq.user?._id || anyReq.user?.id || anyReq.userId;
}

export async function getTaskComments(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(workspaceId) ||
      !mongoose.Types.ObjectId.isValid(taskId)
    ) {
      return res.status(400).json({ message: "Invalid workspaceId ya taskId" });
    }

    const comments = await Comment.find({ workspaceId, taskId })
      .populate("authorId", "name email avatar")
      .sort({ createdAt: 1 });

    return res.status(200).json({ comments });
  } catch (err) {
    next(err);
  }
}

export async function addTaskComment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { workspaceId, taskId } = req.params;
    const { body } = req.body as { body?: string };
    const authorId = getUserId(req);

    if (!authorId) {
      return res.status(401).json({ message: "Unauthorized: user nahi mila" });
    }

    if (!body || !body.trim()) {
      return res.status(400).json({ message: "Comment empty nahi ho sakta" });
    }

    if (
      !mongoose.Types.ObjectId.isValid(workspaceId) ||
      !mongoose.Types.ObjectId.isValid(taskId)
    ) {
      return res.status(400).json({ message: "Invalid workspaceId ya taskId" });
    }

    const created = await Comment.create({
      workspaceId,
      taskId,
      authorId,
      body: body.trim(),
    });

    const comment = await created.populate("authorId", "name email avatar");

    const [task, memberDocs, workspace] = await Promise.all([
      Task.findById(taskId).select("title"),
      // FIX: Member model mein field ka naam "workspace" hai, "workspaceId" nahi
      Member.find({ workspace: workspaceId }).lean(),
      Workspace.findById(workspaceId).lean(),
    ]);

    const authorObj = comment.authorId as unknown as { name?: string };
    const commenterName = authorObj?.name || "Kisi member";
    const taskTitle = task?.title || "Task";
    const notifMessage = `${commenterName} ne "${taskTitle}" par comment kiya: "${body.trim()}"`;

    const io = req.app.get("io");

    // Workspace ke saare members (OWNER, ADMIN, MEMBER) ki user ids
    const memberIds = memberDocs.map((m) => (m.user ? String(m.user) : ""));

    // Owner ka backup (agar owner ka Member document na bana ho)
    const ws = workspace as Record<string, unknown> | null;
    const ownerRaw = ws?.ownerId ?? ws?.owner ?? ws?.createdBy ?? ws?.userId;
    const ownerId = ownerRaw ? String(ownerRaw) : "";

    // Comment karne wale ko chhodkar baaki sabko
    const uniqueRecipients = Array.from(
      new Set(
        [...memberIds, ownerId].filter(
          (id: string) => id && id !== String(authorId)
        )
      )
    );

    

    for (const recipientId of uniqueRecipients) {
      const notif = await Notification.create({
        userId: recipientId,
        workspaceId,
        taskId,
        message: notifMessage,
        read: false,
      });

      if (io) {
        io.to(recipientId).emit("notification:new", {
          id: notif._id.toString(),
          workspaceId,
          taskId,
          message: notifMessage,
          read: false,
          createdAt: notif.createdAt,
        });
      }
    }

    return res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
}