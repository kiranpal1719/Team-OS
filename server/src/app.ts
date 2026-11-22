import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import routes from "./routes";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "SprintNest API chal rahi hai 🚀" });
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;