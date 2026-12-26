import { Router, Request, Response, NextFunction } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

const router = Router();

function getGoogleClient() {
  return new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
}

router.post("/google", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { credential } = req.body as { credential?: string };

    if (!credential) {
      return res.status(400).json({ message: "Google credential missing hai." });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ message: "Server par GOOGLE_CLIENT_ID set nahi hai." });
    }

    const client = getGoogleClient();
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      return res.status(400).json({ message: "Google account se email nahi mila." });
    }

    const email = payload.email.toLowerCase().trim();
    const name = payload.name?.trim() || email.split("@")[0];
    const googleId = payload.sub;
    const avatar = payload.picture || "";

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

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
      if (!user.googleId) user.googleId = googleId;
      if (!user.avatar && avatar) user.avatar = avatar;
      await user.save();
    }

    const secret = process.env.JWT_SECRET || "dev-secret";
    const token = jwt.sign({ id: String(user._id) }, secret, { expiresIn: "7d" });

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        currentWorkspace: user.currentWorkspace ? String(user.currentWorkspace) : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;