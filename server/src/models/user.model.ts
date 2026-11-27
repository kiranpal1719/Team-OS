import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  googleId?: string;
  provider: "local" | "google";
  avatar?: string;
  currentWorkspace?: mongoose.Types.ObjectId | null;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
      type: String,
      required: function (this: IUser) {
        return (this.provider || "local") === "local";
      },
    },
    googleId: { type: String, unique: true, sparse: true },
    provider: { type: String, enum: ["local", "google"], default: "local" },
    avatar: { type: String, default: "" },
    currentWorkspace: { type: Schema.Types.ObjectId, ref: "Workspace", default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);