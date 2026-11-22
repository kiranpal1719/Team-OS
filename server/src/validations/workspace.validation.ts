import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, "Naam kam se kam 2 letters ka ho").max(80),
  description: z.string().trim().max(300).optional(),
});

export const updateWorkspaceSchema = createWorkspaceSchema.partial();

export const joinWorkspaceSchema = z.object({
  inviteCode: z.string().trim().min(1, "Invite code daalo"),
});

// OWNER yaha nahi hai: owner sirf ek hota hai, role se owner banaya nahi ja sakta
export const changeRoleSchema = z.object({
  role: z.enum(["ADMIN", "MEMBER"]),
});