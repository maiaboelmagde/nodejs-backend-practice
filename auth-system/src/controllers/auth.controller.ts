
import type { Request, Response } from "express";
import { registerSchema } from "../validators/auth.validation.js";
import { authService } from "../services/auth.service.js";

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

export const authController = {
  registerUser,
};
