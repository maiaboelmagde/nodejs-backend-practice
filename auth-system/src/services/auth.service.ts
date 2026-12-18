import bcrypt from "bcrypt";
import { userRepository } from "../repositories/auth.repo.js";

interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

async function registerUser(data: RegisterUserInput) {
  const { name, email, password } = data;

  const passwordHash = await bcrypt.hash(password, 10);

  return userRepository.create({
    name,
    email,
    passwordHash,
  });
}

async function loginUser(email: string, password: string) {
  const user = await userRepository.findUserWithPassword(email);
  if (!user) {
    throw new Error("Invalid email or password");
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }
  console.log("User logged in successfully:", user);
  return user;
}

export const authService = {
  registerUser,
  loginUser,
};
