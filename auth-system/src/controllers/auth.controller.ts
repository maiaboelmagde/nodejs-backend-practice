import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "../validators/auth.validation.js";
import { authService } from "../services/auth.service.js";
import { sessionService } from "../services/session.service.js";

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
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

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

export const authController = {
  registerUser,
  loginUser,
};
