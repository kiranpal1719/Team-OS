import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import workspaceRoutes from "./routes/workspace.routes";

const app = express();



app.set("trust proxy", 1);



const corsOptions: cors.CorsOptions = {
  origin: [
    "http://localhost:5173",
    "https://vercel.app",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); 


app.use(cookieParser());
app.use(express.json());


app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.get("/", (_req: Request, res: Response) => {
  res.status(200).send("Server chal raha hai!");
});


app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Server Error:", err);
  res.status(500).json({ message: err.message || "Internal Server Error" });
});

export default app;
