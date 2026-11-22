import { randomBytes } from "crypto";
import { Document, Schema, Types, model } from "mongoose";

export interface IWorkspace extends Document {
  name: string;
  description?: string;
  owner: Types.ObjectId;
  inviteCode: string;
}

const workspaceSchema = new Schema<IWorkspace>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300 },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    inviteCode: {
      type: String,
      unique: true,
      default: () => randomBytes(4).toString("hex"),
    },
  },
  { timestamps: true }
);

export const Workspace = model<IWorkspace>("Workspace", workspaceSchema);