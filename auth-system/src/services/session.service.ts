import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

const hashRefreshToken = (refreshToken: string) => {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
};

const generateAccessToken = (userId: mongoose.Types.ObjectId, sessionId: string) => {
  return jwt.sign(
    { sub: userId.toString(), sessionId },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: "15m" }
  );
};

export const sessionService = {
    generateRefreshToken,
    hashRefreshToken,
    generateAccessToken
};
