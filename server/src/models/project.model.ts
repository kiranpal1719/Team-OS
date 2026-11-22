import { Document, Schema, Types, model } from "mongoose";

export interface IProject extends Document {
  name: string;
  emoji: string;
  description?: string;
  workspace: Types.ObjectId;
  createdBy: Types.ObjectId;
}

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    emoji: { type: String, default: "📁" },
    description: { type: String, trim: true, maxlength: 300 },
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

projectSchema.index({ workspace: 1, createdAt: -1 });

export const Project = model<IProject>("Project", projectSchema);