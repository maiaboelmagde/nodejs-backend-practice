import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";
import { sessionRepository } from "../repositories/session.repo.js";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

const hashRefreshToken = (refreshToken: string) => {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
};

const createSession = async (userId: mongoose.Types.ObjectId, refreshTokenHash: string) => {
  const session = await sessionRepository.createSession(
    userId,
    refreshTokenHash,
    new Date(Date.now() + SESSION_DURATION)
  ); // Set expiration to 7 days from now
  return session;
};

const generateAccessToken = (userId: mongoose.Types.ObjectId, sessionId: mongoose.Types.ObjectId) => {
  return jwt.sign(
    { sub: userId.toString(), sessionId: sessionId.toString() },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: "15m" }
  );
};

export const sessionService = {
  generateRefreshToken,
  hashRefreshToken,
  createSession,
  generateAccessToken
};
