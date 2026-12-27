import mongoose from "mongoose";
import { Session } from "../models/session.model.js";

const findSessionByRefreshTokenHash = async (
  refreshTokenHash: string
) => {
  return Session.findOne({ refreshTokenHash });
};

const findActiveSessionById = async (sessionId: mongoose.Types.ObjectId,userId: mongoose.Types.ObjectId) => {
  const now = new Date();
  return Session.findOne({
    _id: sessionId,
    userId,
    revokedAt: null,
    expiresAt: { $gt: now },
  });
};

const createSession = (
  userId: mongoose.Types.ObjectId,
  refreshTokenHash: string,
  expiresAt: Date
) => {
  const newSession = new Session({
    userId,
    refreshTokenHash,
    expiresAt,
  });

  return newSession.save();
};

const rotateRefreshToken = async (
  sessionId: mongoose.Types.ObjectId,
  oldRefreshTokenHash: string,
  newRefreshTokenHash: string
) => {
  const now = new Date();

  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      refreshTokenHash: oldRefreshTokenHash,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: newRefreshTokenHash,
        lastUsedAt: now,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
};

const revokeSessionByRefreshTokenHash = async (
  refreshTokenHash: string
) => {
  return Session.findOneAndUpdate(
    {
      refreshTokenHash,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
};

export const sessionRepository = {
  findSessionByRefreshTokenHash,
  findActiveSessionById,
  createSession,
  rotateRefreshToken,
  revokeSessionByRefreshTokenHash,
};



