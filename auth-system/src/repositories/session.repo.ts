import mongoose from "mongoose";
import { Session } from "../models/session.model.js";

const findSessionByRefreshTokenHash = async (refreshTokenHash: string) => {
    return Session.findOne({ refreshTokenHash });
};

const createSession = (userId: mongoose.Types.ObjectId, refreshTokenHash: string, expiresAt: Date) => {
    const newSession = new Session({ userId, refreshTokenHash, expiresAt });
    return newSession.save();
}

const updateSession = (sessionId: string, updates: Partial<{ revokedAt: Date | null; lastUsedAt: Date | null }>) => {
    return Session.findByIdAndUpdate(sessionId, updates, { new: true, runValidators: true });
}

const revokeSession = (sessionId: string, revokedAtDate: Date) => {
    return updateSession(sessionId, { revokedAt: revokedAtDate });
}

export const sessionRepository = {
    findSessionByRefreshTokenHash,
    createSession,
    updateSession,
    revokeSession
};
