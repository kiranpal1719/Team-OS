import { Document, Schema, Types, model } from "mongoose";

export interface IMember extends Document {
  user: Types.ObjectId;
  workspace: Types.ObjectId;
  role: "OWNER" | "ADMIN" | "MEMBER";
  joinedAt: Date;
}

const memberSchema = new Schema<IMember>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
    role: {
      type: String,
      enum: ["OWNER", "ADMIN", "MEMBER"],
      default: "MEMBER",
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ek user ek workspace me ek hi baar member ban sake
memberSchema.index({ user: 1, workspace: 1 }, { unique: true });

export const Member = model<IMember>("Member", memberSchema);
