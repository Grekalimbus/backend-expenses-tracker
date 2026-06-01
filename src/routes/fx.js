import { Router } from "express";
import { getUsdRates } from "../lib/fxProvider.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const payload = await getUsdRates();
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

export default router;
