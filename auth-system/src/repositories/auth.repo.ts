import { User } from "../models/user.model.js";

interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export async function create(data: CreateUserData) {
    const newUser = new User(data);
    return await newUser.save();
}

async function findByEmail(email: string) {
  return User.findOne({ email });
}

async function findUserWithPassword(email: string) {
  return User.findOne({ email }).select("+passwordHash");
}
export const userRepository = {
  create,
  findByEmail,
  findUserWithPassword,
};
