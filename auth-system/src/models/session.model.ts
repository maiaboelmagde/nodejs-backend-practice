// src/models/session.model.ts 
import mongoose, { Schema, type Document } from "mongoose";

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  refreshTokenHash: string;
  expiresAt: Date;
  revokeAt: Date | null;
  lastUsedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "Token is required"],
      select: false,
    },
    expiresAt: {
      type: Date,
      required: [true, "Expiration date is required"],
    },
    revokeAt: {
      type: Date,
      default: null,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Find sessions belonging to a specific user
sessionSchema.index({ userId: 1 });

// Ensure a token hash belongs to only one session
sessionSchema.index(
  { refreshTokenHash: 1 },
  { unique: true }
);

// Find expired sessions when needed
sessionSchema.index({ expiresAt: 1 });   //for Token Reuse Detection

export const Session = mongoose.model<ISession>("Session", sessionSchema);
