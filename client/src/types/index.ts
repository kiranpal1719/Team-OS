export type Role = "OWNER" | "ADMIN" | "MEMBER";

export type TaskStatus =
  | "BACKLOG"
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "DONE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
export type TaskType = "TASK" | "BUG" | "STORY";

export interface User {
  id: string;
  name: string;
  email: string;
  currentWorkspace: string | null;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  description?: string;
  role: Role;
}

export interface WorkspaceDetail {
  id: string;
  name: string;
  description?: string;
  owner: string;
  role: Role;
  inviteCode?: string;
}

export interface WorkspaceStats {
  total: number;
  completed: number;
  overdue: number;
  projects: number;
  members: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
  createdAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  taskType: TaskType;
  dueDate?: string | null;
  projectId: string;
  projectName?: string;
  projectEmoji?: string;
  assigneeId?: string;
  assigneeName?: string;
  assigneeEmail?: string;
}

export interface TasksResponse {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt?: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  workspaceId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  workspaceId: string;
  type: "TASK_CREATED" | "TASK_UPDATED" | "COMMENT_ADDED" | "MEMBER_JOINED";
  message: string;
  read: boolean;
  createdAt: string;
}