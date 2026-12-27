import "dotenv/config";
import express from "express";
import { connectDB } from "./config/db.js";
import AuthRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import { authenticate } from "./middlewares/authenticate.middleware.js";
const app = express();

await connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes  
app.use("/api/auth", AuthRoutes);



// Catch-all 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    status: 'fail',
    message: `Route ${req.originalUrl} not found`
  });
});

app.listen(process.env.PORT || 3000, () => console.log(`Server running \nhttp://localhost:${process.env.PORT || 3000}`));
