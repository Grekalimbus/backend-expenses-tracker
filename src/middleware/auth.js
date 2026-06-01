import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/auth.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token =
    typeof header === "string" && header.startsWith("Bearer ")
      ? header.slice(7)
      : null;

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (typeof payload.sub !== "string") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.userId = payload.sub;
    req.userEmail = typeof payload.email === "string" ? payload.email : undefined;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}
