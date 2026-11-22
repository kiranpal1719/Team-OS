import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Naam kam se kam 2 letters ka ho").max(60),
  email: z.string().trim().toLowerCase().email("Valid email daalo"),
  password: z.string().min(6, "Password kam se kam 6 characters ka ho").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email daalo"),
  password: z.string().min(1, "Password daalo"),
});