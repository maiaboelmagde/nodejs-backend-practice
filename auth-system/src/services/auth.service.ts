import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";

interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

async function registerUser(data: RegisterUserInput) {
  const { name, email, password } = data;

  const passwordHash = await bcrypt.hash(password, 10);

  const user = new User({
    name,
    email,
    passwordHash,
  });

  const newUser = await user.save();

  return newUser;
}

export const authService = {
  registerUser,
};
