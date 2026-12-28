
import { z } from "zod";
import { TASK_PRIORITY, TASK_STATUS } from "../constants/task";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const TASK_TYPE = ["TASK", "BUG", "STORY"] as const;

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Title kam se kam 2 letters ka ho").max(120),
  description: z.string().trim().max(1000).optional(),
  projectId: objectId,
  status: z.enum(TASK_STATUS).optional(),
  priority: z.enum(TASK_PRIORITY).optional(),
  taskType: z.enum(TASK_TYPE).default("TASK"),
  assignee: objectId.nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

export const updateTaskSchema = createTaskSchema
  .omit({ projectId: true })
  .partial();

export const listTasksQuerySchema = z.object({
  projectId: objectId.optional(),
  status: z.enum(TASK_STATUS).optional(),
  priority: z.enum(TASK_PRIORITY).optional(),
  assignee: z.union([
    objectId,
    z.literal("me"),
    z.literal("unassigned"),
  ]).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(10),
});

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
