import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "../validators/auth.validation.js";
import { authService } from "../services/auth.service.js";
import { RefreshTokenError, sessionService } from "../services/session.service.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};


async function registerUser(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid input",
      errors: result.error.issues,
    });
  }

  try {
    const newUser = await authService.registerUser(result.data);

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      message: "Something went wrong during registration",
    });
  }
}

async function loginUser(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);
  if (result.success === false) {
    return res.status(400).json({
      message: "Invalid input",
      errors: result.error.issues,
    });
  }
  try {
    const login = await authService.loginUser(result.data.email, result.data.password);

    const refreshToken = sessionService.generateRefreshToken();
    const refreshTokenHash = sessionService.hashRefreshToken(refreshToken);
    const session = await sessionService.createSession(login._id, refreshTokenHash);
    const accessToken = sessionService.generateAccessToken(login._id, session._id);
    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    return res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: login._id,
        name: login.name,
        email: login.email,
        role: login.role,
      },
    });
  } catch (e: unknown) {
    return res.status(401).json({
      message: e instanceof Error ? e.message : "An unknown error occurred",
    });
  }
}


async function refreshToken(req: Request, res: Response) {
  // 1. Read the raw refresh token from the cookie
  const rawRefreshToken = req.cookies?.refreshToken;

  if (
    typeof rawRefreshToken !== "string" ||
    !rawRefreshToken
  ) {
    return res.status(401).json({
      message: "Refresh token is missing",
    });
  }

  try {
    // 2. Hash the old refresh token
    const oldRefreshTokenHash =
      sessionService.hashRefreshToken(rawRefreshToken);

    // 3. Execute the refresh flow
    const result = await sessionService.refreshSession(
      oldRefreshTokenHash
    );

    // 4. Replace the old cookie with the new one
    const remainingTime =
      result.expiresAt.getTime() - Date.now();

    res.cookie("refreshToken", result.refreshToken, {
      ...refreshCookieOptions,
      maxAge: Math.max(0, remainingTime),
    });

    // 5. Return the new access token
    return res.status(200).json({
      message: "Token refreshed successfully",
      accessToken: result.accessToken,
    });
  } catch (error: unknown) {
    if (error instanceof RefreshTokenError) {
      return res.status(401).json({
        message: error.message,
      });
    }
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function logoutUser(req: Request, res: Response) {
  const rawRefreshToken = req.cookies?.refreshToken;

  if (
    typeof rawRefreshToken !== "string" ||
    !rawRefreshToken
  ) {
    return res.status(401).json({
      message: "Refresh token is missing",
    });
  }

  try {
    const refreshTokenHash =
      sessionService.hashRefreshToken(rawRefreshToken);

    await sessionService.logout(refreshTokenHash);

    res.clearCookie("refreshToken", refreshCookieOptions);

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error: unknown) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function getMe(req: Request, res: Response) {
  const userId = req.auth.userId;
  const sessionId = req.auth.sessionId;
  res.status(200).json({
   "Current user info": {
      userId,
      sessionId,
    }
  });
}

export const authController = {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
  getMe
};
