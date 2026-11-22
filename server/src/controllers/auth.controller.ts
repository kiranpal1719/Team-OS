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

  const exists = await User.findOne({ email });
  if (exists) throw new ConflictError("Is email se account pehle se hai");

  const user = await User.create({ name, email, password });

  setAuthCookie(res, signToken(user.id));
  res.status(201).json({
    success: true,
    message: "Account ban gaya",
    user: toPublicUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password schema me select:false hai, isliye yaha explicitly mangna padta hai
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    // Dono case me same message: attacker ko pata na chale email exist karta hai ya nahi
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