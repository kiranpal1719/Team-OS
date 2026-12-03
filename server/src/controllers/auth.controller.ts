import { IUser, User } from "../models/user.model";
import { ConflictError, UnauthorizedError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { clearAuthCookie, setAuthCookie, signToken } from "../utils/jwt";

// Password kabhi response me nahi jana chahiye
const toPublicUser = (user: IUser) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  currentWorkspace: user.currentWorkspace,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = String(email || "").trim().toLowerCase();

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) throw new ConflictError("Is email se account pehle se hai");

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    provider: "local",
  });

  setAuthCookie(res, signToken(user.id));
  res.status(201).json({
    success: true,
    message: "Account ban gaya",
    user: toPublicUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || "").trim().toLowerCase();

  // password schema me select:false hai, isliye yaha explicitly mangna padta hai
  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user) {
    throw new UnauthorizedError("Email ya password galat hai");
  }

  if (user.provider === "google" && !user.password) {
    throw new UnauthorizedError("Ye account Google se bana hai, Google se login karein");
  }

  if (!(await user.comparePassword(password))) {
    throw new UnauthorizedError("Email ya password galat hai");
  }

  setAuthCookie(res, signToken(user.id));
  res.json({
    success: true,
    message: "Login ho gaya",
    user: toPublicUser(user),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logout ho gaya" });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: toPublicUser(req.user!) });
});