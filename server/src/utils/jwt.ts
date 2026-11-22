import { Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const COOKIE_NAME = "token";

const isProd = env.NODE_ENV === "production";

// httpOnly: JavaScript se cookie padhi nahi ja sakti (XSS se bachav)
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? ("none" as const) : ("lax" as const),
};

export function signToken(userId: string) {
  return jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as { userId: string };
}

export function setAuthCookie(res: Response, token: string) {
  // maxAge ko JWT_EXPIRES_IN (7d) ke barabar rakho
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}