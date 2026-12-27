import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { sessionRepository } from "../repositories/session.repo.js";

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    let userId: string;
    let sessionId: string;
    try {
        const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);

        if (
            !payload ||
            typeof payload !== "object" ||
            typeof payload.sub !== "string" ||
            typeof payload.sessionId !== "string"
        ) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        userId = payload.sub;
        sessionId = payload.sessionId;
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ message: "Token expired" });
        }
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (mongoose.Types.ObjectId.isValid(userId) === false || mongoose.Types.ObjectId.isValid(sessionId) === false) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const session = await sessionRepository.findActiveSessionById(new mongoose.Types.ObjectId(sessionId), new mongoose.Types.ObjectId(userId));
        if (!session) {
            return res.status(401).json({ message: "Invalid session" });
        }
    } catch (error) {
        console.error("Authentication database error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
    req.auth = {
        userId: userId,
        sessionId: sessionId,
    };

    next();
};
