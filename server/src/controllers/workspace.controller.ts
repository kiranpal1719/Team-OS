import mongoose, { Types } from "mongoose";
import { hasPermission } from "../constants/roles";
import { Activity } from "../models/activity.model";
import { Comment } from "../models/comment.model";
import { Notification } from "../models/notification.model";
import { Member } from "../models/member.model";
import { Project } from "../models/project.model";
import { Task } from "../models/task.model";
import { User } from "../models/user.model";
import { IWorkspace, Workspace, generateInviteCode } from "../models/workspace.model";
import { ConflictError, ForbiddenError, NotFoundError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

export const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const userId = req.user!._id;
  const session = await mongoose.startSession();
  let workspace: IWorkspace | undefined;

  try {
    await session.withTransaction(async () => {
      const [ws] = await Workspace.create([{ name, description, owner: userId }], { session });
      await Member.create([{ user: userId, workspace: ws._id, role: "OWNER" }], { session });
      await User.updateOne({ _id: userId }, { currentWorkspace: ws._id }, { session });
      workspace = ws;
    });
  } finally {
    await session.endSession();
  }

  res.status(201).json({
    success: true,
    message: "Workspace ban gaya",
    workspace: {
      id: workspace!.id,
      name: workspace!.name,
      description: workspace!.description,
      inviteCode: workspace!.inviteCode,
      role: "OWNER",
    },
  });
});

export const getMyWorkspaces = asyncHandler(async (req, res) => {
  const memberships = await Member.find({ user: req.user!._id })
    .populate<{ workspace: IWorkspace }>("workspace")
    .sort({ createdAt: -1 });

  const workspaces = memberships
    .filter((m) => m.workspace)
    .map((m) => ({
      id: m.workspace.id,
      name: m.workspace.name,
      description: m.workspace.description,
      role: m.role,
    }));

  res.json({ success: true, workspaces });
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.params.workspaceId);
  if (!workspace) throw new NotFoundError("Workspace nahi mila");
  const role = req.member!.role;

  res.json({
    success: true,
    workspace: {
      id: workspace.id,
      name: workspace.name,
      description: workspace.description,
      owner: workspace.owner,
      role,
      ...(hasPermission(role, "MEMBER_INVITE") ? { inviteCode: workspace.inviteCode } : {}),
    },
  });
});

export const updateWorkspace = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const workspace = await Workspace.findByIdAndUpdate(
    req.params.workspaceId,
    {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
    },
    { new: true, runValidators: true }
  );
  if (!workspace) throw new NotFoundError("Workspace nahi mila");

  res.json({
    success: true,
    message: "Workspace update ho gaya",
    workspace: { id: workspace.id, name: workspace.name, description: workspace.description },
  });
});

export const deleteWorkspace = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Comment.deleteMany({ workspaceId }, { session });
      await Notification.deleteMany({ workspaceId }, { session });
      await Activity.deleteMany({ workspace: workspaceId }, { session });
      await Task.deleteMany({ workspace: workspaceId }, { session });
      await Project.deleteMany({ workspace: workspaceId }, { session });
      await Member.deleteMany({ workspace: workspaceId }, { session });
      await User.updateMany(
        { currentWorkspace: workspaceId },
        { currentWorkspace: null },
        { session }
      );
      await Workspace.deleteOne({ _id: workspaceId }, { session });
    });
  } finally {
    await session.endSession();
  }

  res.json({ success: true, message: "Workspace delete ho gaya" });
});

export const resetInviteCode = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.params.workspaceId);
  if (!workspace) throw new NotFoundError("Workspace nahi mila");

  workspace.inviteCode = generateInviteCode();
  await workspace.save();

  res.json({ success: true, message: "Naya invite code ban gaya", inviteCode: workspace.inviteCode });
});

export const joinWorkspace = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;
  const userId = req.user!._id;

  const workspace = await Workspace.findOne({ inviteCode: inviteCode?.trim() });
  if (!workspace) throw new NotFoundError("Invite code galat hai");

  const already = await Member.findOne({ user: userId, workspace: workspace._id });
  if (already) throw new ConflictError("Tum pehle se is workspace me ho");

  await Member.create({ user: userId, workspace: workspace._id, role: "MEMBER" });
  await User.updateOne({ _id: userId }, { currentWorkspace: workspace._id });

  res.json({ success: true, message: `${workspace.name} join kar liya`, workspaceId: workspace.id });
});

type PopulatedUser = { _id: Types.ObjectId; name: string; email: string };

export const getMembers = asyncHandler(async (req, res) => {
  const members = await Member.find({ workspace: req.params.workspaceId })
    .populate<{ user: PopulatedUser | null }>("user", "name email")
    .sort({ joinedAt: 1 });

  res.json({
    success: true,
    members: members
      .filter((m) => m.user)
      .map((m) => ({
        id: m.id,
        role: m.role,
        joinedAt: m.joinedAt,
        user: { id: m.user!._id, name: m.user!.name, email: m.user!.email },
      })),
  });
});

export const changeMemberRole = asyncHandler(async (req, res) => {
  const { workspaceId, memberId } = req.params;
  const { role } = req.body;

  if (role === "OWNER") throw new ForbiddenError("Kisi ko Owner role assign nahi kar sakte");

  const member = await Member.findOne({ _id: memberId, workspace: workspaceId });
  if (!member) throw new NotFoundError("Member nahi mila");
  if (member.role === "OWNER") throw new ForbiddenError("Owner ka role nahi badal sakte");
  if (member.user.toString() === req.user!._id.toString()) {
    throw new ForbiddenError("Apna khud ka role nahi badal sakte");
  }

  member.role = role;
  await member.save();

  res.json({ success: true, message: "Role badal diya", role: member.role });
});

export const removeMember = asyncHandler(async (req, res) => {
  const { workspaceId, memberId } = req.params;

  const target = await Member.findOne({ _id: memberId, workspace: workspaceId });
  if (!target) throw new NotFoundError("Member nahi mila");
  if (target.role === "OWNER") throw new ForbiddenError("Owner ko remove nahi kar sakte");
  if (target.user.toString() === req.user!._id.toString()) {
    throw new ForbiddenError("Khud ko remove nahi kar sakte");
  }

  await target.deleteOne();
  await User.updateOne(
    { _id: target.user, currentWorkspace: workspaceId },
    { currentWorkspace: null }
  );
  await Task.updateMany({ workspace: workspaceId, assignee: target.user }, { assignee: null });

  res.json({ success: true, message: "Member remove ho gaya" });
});