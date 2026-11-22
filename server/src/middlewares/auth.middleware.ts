import { User } from "../models/user.model";
import { UnauthorizedError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { COOKIE_NAME, verifyToken } from "../utils/jwt";

export const isAuthenticated = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new UnauthorizedError();

  let userId: string;
  try {
    userId = verifyToken(token).userId;
  } catch {
    throw new UnauthorizedError("Session expire ho gaya, dobara login karo");
  }

  const user = await User.findById(userId);
  if (!user) throw new UnauthorizedError();

  req.user = user;
  next();
});