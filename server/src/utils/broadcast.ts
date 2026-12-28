import { RequestHandler } from "express";

export const broadcast = (event: string): RequestHandler => (req, res, next) => {
  const { workspaceId, taskId } = req.params;
  res.on("finish", () => {
    if (res.statusCode < 300) req.app.get("io")?.to(workspaceId).emit(event, { taskId });
  });
  next();
};