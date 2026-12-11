import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";

const router = Router();

// url-base/auth/register
// body: { name:"", email:"", password: "" }
router.post("/register", authController.registerUser);

export default router;
