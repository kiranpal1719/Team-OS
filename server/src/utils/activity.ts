import { Types } from "mongoose";
import { Activity } from "../models/activity.model";
import { asyncHandler } from "./asyncHandler";

export async function logActivity(
  workspace: Types.ObjectId,
  user: unknown,
  action: "created" | "updated" | "deleted",
  taskTitle: string
) {
  try {
    await Activity.create({ workspace, user, action, taskTitle });
  } catch (error) {
    // history save na ho tab bhi task ka kaam fail nahi hona chahiye
    console.error("Activity save nahi hui:", error);
  }
}

export const listActivities = asyncHandler(async (req, res) => {
  const activities = await Activity.find({ workspace: req.params.workspaceId })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate("user", "name");

  res.json({ success: true, activities });
});