import { Router, Request, Response, NextFunction } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model";

const router = Router();
const client = new OAuth2Client();

function getJwtSecret(): string | null {
  return process.env.JWT_SECRET?.trim() || null;
}

function setAuthCookie(res: Response, token: string): void {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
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
    currentWorkspace: user.currentWorkspace
      ? String(user.currentWorkspace)
      : null,
  };
}

// POST /api/auth/register
router.post(
  "/register",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, email, password } = req.body as {
        name?: string;
        email?: string;
        password?: string;
      };

      if (!name?.trim() || !email?.trim() || !password) {
        res.status(400).json({
          message: "Name, email aur password teeno zaroori hain.",
        });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          message: "Password kam se kam 6 characters ka hona chahiye.",
        });
        return;
      }

      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await User.findOne({ email: normalizedEmail });

      if (existingUser) {
        res.status(409).json({
          message: "Is email se account pehle se मौजूद hai.",
        });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        provider: "local",
        currentWorkspace: null,
      });

      const secret = getJwtSecret();
      if (!secret) {
        res.status(500).json({
          message: "JWT_SECRET server .env mein missing hai.",
        });
        return;
      }

      const token = jwt.sign({ id: String(user._id) }, secret, {
        expiresIn: "7d",
      });

      setAuthCookie(res, token);

      res.status(201).json({
        message: "Account ban gaya!",
        user: formatUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body as {
        email?: string;
        password?: string;
      };

      if (!email?.trim() || !password) {
        res.status(400).json({
          message: "Email aur password dono zaroori hain.",
        });
        return;
      }

      const normalizedEmail = email.toLowerCase().trim();

      // Agar schema me password `select: false` hai to `.select("+password")` zaroori hai
      const user = await User.findOne({ email: normalizedEmail }).select(
        "+password"
      );

      if (!user || !user.password) {
        res.status(401).json({
          message: "Invalid email ya password.",
        });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        res.status(401).json({
          message: "Invalid email ya password.",
        });
        return;
      }

      const secret = getJwtSecret();
      if (!secret) {
        res.status(500).json({
          message: "JWT_SECRET server .env mein missing hai.",
        });
        return;
      }

      const token = jwt.sign({ id: String(user._id) }, secret, {
        expiresIn: "7d",
      });

      setAuthCookie(res, token);

      res.status(200).json({
        message: "Login successful!",
        user: formatUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/google
router.post(
  "/google",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { credential } = req.body as {
        credential?: string;
      };

      if (!credential) {
        res.status(400).json({
          message: "Google credential missing hai.",
        });
        return;
      }

      const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
      if (!clientId) {
        res.status(500).json({
          message: "Server par GOOGLE_CLIENT_ID set nahi hai.",
        });
        return;
      }

      const parts = credential.split(".");
      if (parts.length !== 3) {
        res.status(400).json({
          message: "Invalid Google credential.",
        });
        return;
      }

      const tokenPayload = JSON.parse(
        Buffer.from(parts[1], "base64url").toString("utf8")
      );

      if (tokenPayload.aud !== clientId) {
        res.status(401).json({
          message: "Google Client ID mismatch hai.",
        });
        return;
      }

      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });

      const payload = ticket.getPayload();
      if (!payload?.email || !payload.email_verified) {
        res.status(400).json({
          message: "Google verified email nahi mila.",
        });
        return;
      }

      const email = payload.email.toLowerCase().trim();
      const name = payload.name?.trim() || email.split("@")[0];
      const googleId = payload.sub;
      const avatar = payload.picture || "";

      let user = await User.findOne({
        $or: [{ googleId }, { email }],
      });

      if (!user) {
        user = await User.create({
          name,
          email,
          googleId,
          provider: "google",
          avatar,
          currentWorkspace: null,
        });
      } else {
        if (!user.googleId) {
          user.googleId = googleId;
        }
        if (!user.avatar && avatar) {
          user.avatar = avatar;
        }
        await user.save();
      }

      const secret = getJwtSecret();
      if (!secret) {
        res.status(500).json({
          message: "JWT_SECRET server .env mein missing hai.",
        });
        return;
      }

      const token = jwt.sign({ id: String(user._id) }, secret, {
        expiresIn: "7d",
      });

      setAuthCookie(res, token);

      res.status(200).json({
        message: "Google login successful!",
        user: formatUser(user),
      });
    } catch (err) {
      console.error("Google Authentication Error:", err);
      next(err);
    }
  }
);

// GET /api/auth/me
router.get(
  "/me",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.cookies?.token as string | undefined;
      if (!token) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }

      const secret = getJwtSecret();
      if (!secret) {
        res.status(500).json({
          message: "JWT_SECRET server .env mein missing hai.",
        });
        return;
      }

      const decoded = jwt.verify(token, secret) as { id?: string };
      if (!decoded?.id) {
        res.status(401).json({ message: "Invalid token" });
        return;
      }

      const user = await User.findById(decoded.id);
      if (!user) {
        res.status(401).json({ message: "User nahi mila" });
        return;
      }

      res.status(200).json({
        user: formatUser(user),
      });
    } catch {
      res.status(401).json({ message: "Invalid ya expired token" });
    }
  }
);

// POST /api/auth/logout
router.post("/logout", (_req: Request, res: Response): void => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ message: "Logged out successfully" });
});

export default router;