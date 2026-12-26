import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";
import { sessionRepository } from "../repositories/session.repo.js";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

export class RefreshTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RefreshTokenError";
  }
}

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

const hashRefreshToken = (refreshToken: string) => {
  return crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");
};

const createSession = async (
  userId: mongoose.Types.ObjectId,
  refreshTokenHash: string
) => {
  return sessionRepository.createSession(
    userId,
    refreshTokenHash,
    new Date(Date.now() + SESSION_DURATION)
  );
};

const generateAccessToken = (
  userId: mongoose.Types.ObjectId,
  sessionId: mongoose.Types.ObjectId
) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      sessionId: sessionId.toString(),
    },
    process.env.ACCESS_TOKEN_SECRET!,
    {
      expiresIn: "15m",
    }
  );
};

const validateRefreshToken = async (
  refreshTokenHash: string
) => {
  const session =
    await sessionRepository.findSessionByRefreshTokenHash(
      refreshTokenHash
    );

  if (!session) {
    throw new RefreshTokenError("Invalid refresh token");
  }

  if (session.revokedAt) {
    throw new RefreshTokenError("Session has been revoked");
  }

  if (session.expiresAt <= new Date()) {
    throw new RefreshTokenError("Refresh token has expired");
  }

  return session;
};

const refreshSession = async (oldRefreshTokenHash: string) => {
  // 1. Validate the old refresh token
  const session = await validateRefreshToken(oldRefreshTokenHash);

  // 2. Generate a new refresh token
  const newRefreshToken = generateRefreshToken();

  // 3. Hash the new refresh token
  const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

  // 4. Generate the new access token
  const accessToken = generateAccessToken(
    session.userId,
    session._id
  );

  // 5. Atomically replace the old refresh token hash
  const updatedSession =
    await sessionRepository.rotateRefreshToken(
      session._id,
      oldRefreshTokenHash,
      newRefreshTokenHash
    );

  if (!updatedSession) {
    throw new RefreshTokenError("Refresh token is no longer valid");
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
    expiresAt: updatedSession.expiresAt,
  };
};

const logout = async (refreshTokenHash: string) => {
  await sessionRepository.revokeSessionByRefreshTokenHash(
    refreshTokenHash
  );
};

export const sessionService = {
  generateRefreshToken,
  hashRefreshToken,
  createSession,
  generateAccessToken,
  validateRefreshToken,
  refreshSession,
  logout,
};
