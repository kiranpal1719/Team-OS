import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  MONGO_URI: z.string().min(1, "MONGO_URI required hai"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET kam se kam 16 characters ka rakho"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ .env me galti hai:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;