import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { Member } from "./models/member.model";

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const found = header
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(name + "="));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

export function initSocket(server: HttpServer) {
  const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim());
  origins.push("https://team-os-dusky.vercel.app");

  const io = new Server(server, {
    cors: { origin: origins, credentials: true },
  });

  // Login cookie (JWT) se user pehchano
  io.use((socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "token");
      const secret = process.env.JWT_SECRET?.trim();
      if (!token || !secret) return next(new Error("Unauthorized"));

      const decoded = jwt.verify(token, secret) as { id?: string };
      if (!decoded?.id) return next(new Error("Unauthorized"));

      socket.data.userId = decoded.id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    // har user apne user-id wale room mein (notification yahin aati hai)
    socket.join(String(socket.data.userId));

    socket.on("join:workspace", async (workspaceId: string) => {
      try {
        if (!Types.ObjectId.isValid(workspaceId)) return;
        const member = await Member.exists({
          workspace: workspaceId,
          user: socket.data.userId,
        });
        if (member) socket.join(String(workspaceId));
      } catch (err) {
        console.error("Socket join error:", err);
      }
    });

    socket.on("leave:workspace", (workspaceId: string) => {
      if (workspaceId) socket.leave(String(workspaceId));
    });
  });

  return io;
}