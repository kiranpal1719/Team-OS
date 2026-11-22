import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env";

// Kuch WiFi/ISP SRV lookup block karte hain, isliye Google DNS use karte hain
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  }
}