import { Types } from "mongoose";
import { Comment } from "../models/comment.model";
import { Notification } from "../models/notification.model";
import { Member } from "../models/member.model";
import { Project } from "../models/project.model";
import { Task, TASK_TYPES } from "../models/task.model";
import { BadRequestError, NotFoundError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { escapeRegex, paginationMeta, toObjectId } from "../utils/query";
import { logActivity } from "../utils/activity";
import { getTaskStats } from "../utils/taskStats";
import { ListTasksQuery } from "../validations/task.validation";

type PopulatedProject = {
  _id: Types.ObjectId;
  name: string;
  emoji: string;
};

type PopulatedUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
};

type TaskLike = {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  taskType?: string;
  dueDate: Date | null;
  project: PopulatedProject | null;
  assignee: PopulatedUser | null;
};

const serializeTask = (t: TaskLike) => ({
  id: t.id,
  title: t.title,
  description: t.description,
  status: t.status,
  priority: t.priority,
  taskType: t.taskType || "TASK",
  dueDate: t.dueDate,
  project: t.project
    ? { id: t.project._id, name: t.project.name, emoji: t.project.emoji }
    : null,
  assignee: t.assignee
    ? { id: t.assignee._id, name: t.assignee.name, email: t.assignee.email }
    : null,
});

async function assertAssigneeIsMember(workspaceId: Types.ObjectId, userId: string) {
  const isMember = await Member.exists({ workspace: workspaceId, user: userId });
  if (!isMember) {
    throw new BadRequestError("Assignee is workspace ka member nahi hai");
  }
}

function validateTaskType(taskType: unknown) {
  if (taskType === undefined) return "TASK";
  if (
    typeof taskType !== "string" ||
    !TASK_TYPES.includes(taskType as (typeof TASK_TYPES)[number])
  ) {
    throw new BadRequestError("Invalid task type");
  }
  return taskType;
}

export const createTask = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const { projectId, ...rest } = req.body;

  const project = await Project.findOne({ _id: projectId, workspace: workspaceId });
  if (!project) {
    throw new NotFoundError("Is workspace me ye project nahi mila");
  }

  if (rest.assignee) {
    await assertAssigneeIsMember(workspaceId, rest.assignee);
  }

  const task = await Task.create({
    ...rest,
    taskType: validateTaskType(rest.taskType),
    project: project._id,
    workspace: workspaceId,
    createdBy: req.user!._id,
  });

  const populated = await task.populate([
    { path: "project", select: "name emoji" },
    { path: "assignee", select: "name email" },
  ]);

  await logActivity(workspaceId, req.user!._id, "created", task.title);

  res.status(201).json({
    success: true,
    message: "Task ban gaya",
    task: serializeTask(populated as unknown as TaskLike),
  });
});

export const listTasks = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const { projectId, status, priority, assignee, search, sort, page, limit } =
    req.query as unknown as ListTasksQuery;

  const filter: Record<string, unknown> = { workspace: workspaceId };

  if (projectId) filter.project = projectId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (assignee === "me") {
    filter.assignee = req.user!._id;
  } else if (assignee === "unassigned") {
    filter.assignee = null;
  } else if (assignee) {
    filter.assignee = assignee;
  }

  if (search) {
    filter.title = { $regex: escapeRegex(search), $options: "i" };
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: sort === "oldest" ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate<{ project: PopulatedProject | null }>("project", "name emoji")
      .populate<{ assignee: PopulatedUser | null }>("assignee", "name email"),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    tasks: tasks.map((t) => serializeTask(t as unknown as TaskLike)),
    pagination: paginationMeta(total, page, limit),
  });
});

export const getTask = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const taskId = toObjectId(req.params.taskId, "task id");

  const task = await Task.findOne({ _id: taskId, workspace: workspaceId })
    .populate<{ project: PopulatedProject | null }>("project", "name emoji")
    .populate<{ assignee: PopulatedUser | null }>("assignee", "name email");

  if (!task) {
    throw new NotFoundError("Task nahi mila");
  }

  res.json({ success: true, task: serializeTask(task as unknown as TaskLike) });
});

export const updateTask = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const taskId = toObjectId(req.params.taskId, "task id");

  if (req.body.assignee) {
    await assertAssigneeIsMember(workspaceId, req.body.assignee);
  }

  if (req.body.taskType !== undefined) {
    req.body.taskType = validateTaskType(req.body.taskType);
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, workspace: workspaceId },
    req.body,
    { new: true, runValidators: true }
  )
    .populate<{ project: PopulatedProject | null }>("project", "name emoji")
    .populate<{ assignee: PopulatedUser | null }>("assignee", "name email");

  if (!task) {
    throw new NotFoundError("Task nahi mila");
  }

  await logActivity(workspaceId, req.user!._id, "updated", task.title);

  res.json({
    success: true,
    message: "Task update ho gaya",
    task: serializeTask(task as unknown as TaskLike),
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");
  const taskId = toObjectId(req.params.taskId, "task id");

  const task = await Task.findOneAndDelete({ _id: taskId, workspace: workspaceId });
  if (!task) {
    throw new NotFoundError("Task nahi mila");
  }

  // Task ke comments aur notifications bhi hatao
  await Promise.all([
    Comment.deleteMany({ taskId }),
    Notification.deleteMany({ taskId }),
  ]);

  await logActivity(workspaceId, req.user!._id, "deleted", task.title);

  res.json({ success: true, message: "Task delete ho gaya" });
});

export const getWorkspaceAnalytics = asyncHandler(async (req, res) => {
  const workspaceId = toObjectId(req.params.workspaceId, "workspace id");

  const [stats, projects, members] = await Promise.all([
    getTaskStats({ workspace: workspaceId }),
    Project.countDocuments({ workspace: workspaceId }),
    Member.countDocuments({ workspace: workspaceId }),
  ]);

  res.json({ success: true, stats: { ...stats, projects, members } });
});