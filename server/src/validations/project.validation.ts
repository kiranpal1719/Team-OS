import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Naam kam se kam 2 letters ka ho").max(80),
  emoji: z.string().trim().max(8).optional(),
  description: z.string().trim().max(300).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const listProjectsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;