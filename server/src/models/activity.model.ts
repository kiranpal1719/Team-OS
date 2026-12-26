import { Schema, model } from "mongoose";

const activitySchema = new Schema(
  {
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, enum: ["created", "updated", "deleted"], required: true },
    taskTitle: { type: String, required: true },
  },
  { timestamps: true }
);

activitySchema.index({ workspace: 1, createdAt: -1 });

export const Activity = model("Activity", activitySchema);