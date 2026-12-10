// src/index.ts
import "dotenv/config";
import express from "express";
import { connectDB } from "./config/db.js";

const app = express();

await connectDB();
app.listen(process.env.PORT || 3000, () => console.log("Server running"));
