import mongoose from "mongoose";
import { IProject, Project } from "../models/project.model";
import { Task } from "../models/task.model";
import { NotFoundError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { escapeRegex, paginationMeta, toObjectId } from "../utils/query";
import { getTaskStats } from "../utils/taskStats";
import { ListProjectsQuery } from "../validations/project.validation";
import { Comment } from "../models/comment.model";
import { Notification } from "../models/notification.model";

const toProject = (p: IProject) => ({
  id: p.id,
  name: p.name,
  emoji: p.emoji,
  description: p.description,
  createdBy: p.createdBy,
});

export const createProject = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");

  const project = await Project.create({
    ...req.body,
    workspace: workspaceId,
    createdBy: req.user!._id,
  });

  res.status(201).json({
    success: true,
    message: "Project ban gaya",
    project: toProject(project),
  });
});

export const listProjects = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const { search, page, limit } = req.query as unknown as ListProjectsQuery;

  const filter: Record<string, unknown> = { workspace: workspaceId };
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  // Har project ke tasks ki ginti ek hi aggregate me
  const counts = await Task.aggregate([
    {
      $match: {
        workspace: workspaceId,
        project: { $in: projects.map((p) => p._id) },
      },
    },
    {
      $group: {
        _id: "$project",
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ["$status", "DONE"] }, 1, 0] } },
      },
    },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c]));

  res.json({
    success: true,
    projects: projects.map((p) => ({
      ...toProject(p),
      taskCount: countMap.get(p.id)?.total ?? 0,
      doneCount: countMap.get(p.id)?.done ?? 0,
    })),
    pagination: paginationMeta(total, page, limit),
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const projectId = toObjectId(req.params.projectId, "project id");

  const project = await Project.findOne({ _id: projectId, workspace: workspaceId });
  if (!project) throw new NotFoundError("Project nahi mila");

  res.json({ success: true, project: toProject(project) });
});

export const getProjectAnalytics = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const projectId = toObjectId(req.params.projectId, "project id");

  const exists = await Project.exists({ _id: projectId, workspace: workspaceId });
  if (!exists) throw new NotFoundError("Project nahi mila");

  const stats = await getTaskStats({ workspace: workspaceId, project: projectId });
  res.json({ success: true, stats });
});

export const updateProject = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const projectId = toObjectId(req.params.projectId, "project id");

  const project = await Project.findOneAndUpdate(
    { _id: projectId, workspace: workspaceId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!project) throw new NotFoundError("Project nahi mila");

  res.json({
    success: true,
    message: "Project update ho gaya",
    project: toProject(project),
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const projectId = toObjectId(req.params.projectId, "project id");

  const project = await Project.findOne({ _id: projectId, workspace: workspaceId });
  if (!project) throw new NotFoundError("Project nahi mila");

  // Project ke saath uske tasks, comments aur notifications bhi jayenge
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const ids = await Task.find({ project: project._id }).distinct("_id").session(session);
      await Comment.deleteMany({ taskId: { $in: ids } }, { session });
      await Notification.deleteMany({ taskId: { $in: ids } }, { session });
      await Task.deleteMany({ project: projectId, workspace: workspaceId }, { session });
      await Project.deleteOne({ _id: projectId }, { session });
    });
  } finally {
    await session.endSession();
  }

  res.json({ success: true, message: "Project delete ho gaya" });
});