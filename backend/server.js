import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
const port = Number(process.env.PORT || 4000);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

app.get("/api/health", (_request, response) => {
  response.json({ api: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.post("/api/auth/signup", async (request, response, next) => {
  try {
    const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";

    if (!name || !email || !password) {
      return response.status(400).json({ message: "Name, email, and password are required." });
    }
    if (password.length < 8) {
      return response.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ name, email, passwordHash });
    return response.status(201).json({ message: "Account created. You can now log in." });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(409).json({ message: "An account with that email already exists." });
    }
    return next(error);
  }
});

app.post("/api/auth/login", async (request, response, next) => {
  try {
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ message: "Email or password is incorrect." });
    }

    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "1h" });
    return response.json({ message: `Welcome back, ${user.name}.`, token });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error("API request failed:", error.message);
  response.status(500).json({ message: "Server error. Check the API and database configuration." });
});

async function start() {
  if (!mongoUri || !jwtSecret || jwtSecret.length < 32) {
    throw new Error("Set MONGODB_URI and a JWT_SECRET with at least 32 characters in backend/.env.");
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error("Could not start API:", error.message);
  process.exit(1);
});
