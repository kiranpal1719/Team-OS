import { Router, Request, Response, NextFunction } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model";
import { validate } from "../middlewares/validate.middleware";
import { registerSchema, loginSchema } from "../validations/auth.validation";

const router = Router();
const client = new OAuth2Client();

const cookieOptions = {
  httpOnly: true,
  sameSite: "none" as const,
  secure: true,
};

function getJwtSecret(): string | null {
  return process.env.JWT_SECRET?.trim() || null;
}

function formatUser(user: {
  _id: unknown;
  name: string;
  email: string;
  currentWorkspace?: unknown;
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    currentWorkspace: user.currentWorkspace ? String(user.currentWorkspace) : null,
  };
}

// Token banao, cookie set karo aur response bhejo
function sendLogin(
  res: Response,
  user: Parameters<typeof formatUser>[0],
  status: number,
  message: string
): void {
  const secret = getJwtSecret();
  if (!secret) {
    res.status(500).json({ message: "JWT_SECRET server .env mein missing hai." });
    return;
  }
  const token = jwt.sign({ id: String(user._id) }, secret, { expiresIn: "7d" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(status).json({ message, user: formatUser(user) });
}

router.post(
  "/register",
  validate(registerSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, email, password } = req.body;
      if (await User.findOne({ email })) {
        res.status(409).json({ message: "Is email se account pehle se maujood hai." });
        return;
      }
      // Password model ka pre("save") hook hash karta hai
      const user = await User.create({
        name,
        email,
        password,
        provider: "local",
        currentWorkspace: null,
      });
      sendLogin(res, user, 201, "Account ban gaya!");
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select("+password");
      if (!user?.password || !(await bcrypt.compare(password, user.password))) {
        res.status(401).json({ message: "Invalid email ya password." });
        return;
      }
      sendLogin(res, user, 200, "Login successful!");
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/google",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { credential } = req.body as { credential?: string };
      const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
      if (!clientId) {
        res.status(500).json({ message: "Server par GOOGLE_CLIENT_ID set nahi hai." });
        return;
      }
      if (!credential) {
        res.status(400).json({ message: "Google credential missing hai." });
        return;
      }

      const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
      const payload = ticket.getPayload();
      if (!payload?.email || !payload.email_verified) {
        res.status(400).json({ message: "Google verified email nahi mila." });
        return;
      }

      const email = payload.email.toLowerCase().trim();
      const googleId = payload.sub;
      const avatar = payload.picture || "";
      let user = await User.findOne({ $or: [{ googleId }, { email }] });

      if (!user) {
        user = await User.create({
          name: payload.name?.trim() || email.split("@")[0],
          email,
          googleId,
          provider: "google",
          avatar,
          currentWorkspace: null,
        });
      } else if (!user.googleId) {
        res.status(409).json({ message: "Is email ka account hai, password se login karo." });
        return;
      } else if (!user.avatar && avatar) {
        user.avatar = avatar;
        await user.save();
      }

      sendLogin(res, user, 200, "Google login successful!");
    } catch (err) {
      console.error("Google Authentication Error:", err);
      next(err);
    }
  }
);

router.get("/me", async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.token as string | undefined;
    const secret = getJwtSecret();
    if (!token || !secret) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const decoded = jwt.verify(token, secret) as { id?: string };
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({ message: "User nahi mila" });
      return;
    }
    res.status(200).json({ user: formatUser(user) });
  } catch {
    res.status(401).json({ message: "Invalid ya expired token" });
  }
});

router.post("/logout", (_req: Request, res: Response): void => {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({ message: "Logout successful!" });
});

export default router;