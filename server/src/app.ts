import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import workspaceRoutes from "./routes/workspace.routes";
import notificationRoutes from "./routes/notification.routes";
import { notFound, errorHandler } from "./middlewares/error.middleware";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:5173",
  "https://team-os-dusky.vercel.app",
  process.env.CLIENT_ORIGIN,
].filter(Boolean) as string[];

app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));
app.use(
  ["/api/auth/login", "/api/auth/register", "/api/auth/google"],
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { message: "Bahut zyada try, 15 minute baad aana" },
  })
);
app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/notifications", notificationRoutes);
app.get("/", (_req, res) => { res.send("Server chal raha hai!"); });
app.use(notFound);
app.use(errorHandler);

export default app;