import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes"; // अपना सही पाथ चेक कर लें
// बाकी रूट्स यहाँ इम्पोर्ट करें (जैसे workspaceRoutes)

const app = express();

// 1. Render प्रॉक्सी पर HTTPS कुकीज़ को सही से काम करने देने के लिए अनिवार्य
app.set("trust proxy", 1);

// 2. CORS सेटअप (Vercel और Localhost दोनों के लिए)
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://vercel.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 3. कुकीज़ और JSON डेटा पढ़ने के लिए मिडलवेयर
app.use(cookieParser());
app.use(express.json());

// 4. API रूट्स
app.use("/api/auth", authRoutes);
// app.use("/api/workspaces", workspaceRoutes);

// हेल्थ चेक रूट
app.get("/", (_req: Request, res: Response) => {
  res.send("Server chal raha hai!");
});

// ग्लोबल एरर हैंडलर
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Server Error:", err);
  res.status(500).json({ message: err.message || "Internal Server Error" });
});

export default app;
