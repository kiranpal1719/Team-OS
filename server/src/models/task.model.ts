import { Document, Schema, Types, model } from "mongoose";
import {
  TASK_PRIORITY,
  TASK_STATUS,
  TaskPriority,
  TaskStatus,
} from "../constants/task";

export interface ITask extends Document {
  title: string;
  description?: string;
  project: Types.ObjectId;
  workspace: Types.ObjectId;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  dueDate: Date | null;
}

const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    // workspace yaha bhi rakha hai: har query me workspace filter = tenant isolation
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    status: { type: String, enum: TASK_STATUS, default: "TODO" },
    priority: { type: String, enum: TASK_PRIORITY, default: "MEDIUM" },
    assignee: { type: Schema.Types.ObjectId, ref: "User", default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ workspace: 1, project: 1, status: 1 });

export const Task = model<ITask>("Task", taskSchema);