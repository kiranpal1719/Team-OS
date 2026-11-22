export const ROLES = ["OWNER", "ADMIN", "MEMBER"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "WORKSPACE_EDIT",
  "WORKSPACE_DELETE",
  "MEMBER_INVITE",
  "MEMBER_ROLE_CHANGE",
  "MEMBER_REMOVE",
  "PROJECT_CREATE",
  "PROJECT_EDIT",
  "PROJECT_DELETE",
  "TASK_CREATE",
  "TASK_EDIT",
  "TASK_DELETE",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  OWNER: PERMISSIONS,
  ADMIN: [
    "WORKSPACE_EDIT",
    "MEMBER_INVITE",
    "PROJECT_CREATE",
    "PROJECT_EDIT",
    "PROJECT_DELETE",
    "TASK_CREATE",
    "TASK_EDIT",
    "TASK_DELETE",
  ],
  MEMBER: ["TASK_CREATE", "TASK_EDIT"],
};

export const hasPermission = (role: Role, permission: Permission) =>
  ROLE_PERMISSIONS[role].includes(permission);