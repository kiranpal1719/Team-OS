import { User } from "../models/user.model";
import { UnauthorizedError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { COOKIE_NAME, verifyToken } from "../utils/jwt";

export const isAuthenticated = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new UnauthorizedError();

  let userId: string | undefined;
  try {
    const payload = verifyToken(token) as { userId?: string; id?: string };
    userId = payload.userId ?? payload.id;
  } catch {
    throw new UnauthorizedError("Session expire ho gaya, dobara login karo");
  }

  if (!userId) throw new UnauthorizedError();

  const user = await User.findById(userId);
  if (!user) throw new UnauthorizedError();

  req.user = user;
  next();
});