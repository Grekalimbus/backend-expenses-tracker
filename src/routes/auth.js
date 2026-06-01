import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDb } from "../config/db.js";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/auth.js";
import { UserModel } from "../models/User.js";

const router = Router();

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

router.post("/register", async (req, res) => {
  try {
    const emailRaw = req.body?.email;
    const password = req.body?.password;
    const nameRaw = req.body?.name;

    if (!isValidEmail(emailRaw)) {
      return res.status(400).json({ error: "Некорректный email" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Пароль должен быть не короче 6 символов" });
    }

    const email = emailRaw.trim().toLowerCase();
    const name =
      typeof nameRaw === "string" && nameRaw.trim()
        ? nameRaw.trim().slice(0, 80)
        : email.split("@")[0];

    await connectDb();

    const existing = await UserModel.findOne({ email }).select("_id");
    if (existing) {
      return res.status(409).json({ error: "Пользователь с таким email уже существует" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ email, name, password: passwordHash });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: { id: user._id.toString(), email: user.email, name: user.name },
    });
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const emailRaw = req.body?.email;
    const password = req.body?.password;

    if (!isValidEmail(emailRaw) || typeof password !== "string") {
      return res.status(400).json({ error: "Некорректные учётные данные" });
    }

    const email = emailRaw.trim().toLowerCase();
    await connectDb();

    const user = await UserModel.findOne({ email }).select("+password");
    if (!user?.password) {
      return res.status(401).json({ error: "Неверный email или пароль" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Неверный email или пароль" });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: { id: user._id.toString(), email: user.email, name: user.name },
    });
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

export default router;
