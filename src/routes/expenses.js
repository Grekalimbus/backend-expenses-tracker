import { Router } from "express";
import mongoose from "mongoose";
import { connectDb } from "../config/db.js";
import { ExpenseModel } from "../models/Expense.js";
import { buildExpenseAnalytics } from "../lib/expenseAnalytics.js";
import {
  normalizeCategory,
  normalizeDescription,
  normalizeExpenseDate,
  toPublicExpense,
} from "../lib/expensePayload.js";
import { parseExpenseListQuery } from "../lib/expenseQuery.js";
import { convertToTriple } from "../lib/expenseUtils.js";
import { getUsdRates } from "../lib/fxProvider.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const parsed = parseExpenseListQuery(req.userId, new URLSearchParams(req.query));
  if (!parsed.ok) {
    return res.status(400).json({ error: parsed.error });
  }

  const q = parsed.query;
  const skip = (q.page - 1) * q.pageSize;

  const dateMatch = {
    userId: q.userObjectId,
    date: { $gte: q.from, $lte: q.to },
  };

  const listMatch = { ...dateMatch };
  if (q.categories.length > 0) {
    listMatch.category = { $in: q.categories };
  }

  try {
    await connectDb();

    const [facetResult] = await ExpenseModel.aggregate([
      { $match: dateMatch },
      {
        $facet: {
          summary: [
            { $match: listMatch },
            {
              $group: {
                _id: null,
                totalCount: { $sum: 1 },
                thb: { $sum: "$thb" },
                usd: { $sum: "$usd" },
                rub: { $sum: "$rub" },
              },
            },
          ],
          rows: [
            { $match: listMatch },
            { $sort: { date: -1, createdAt: -1 } },
            { $skip: skip },
            { $limit: q.pageSize },
          ],
          byCategory: [
            {
              $group: {
                _id: "$category",
                thb: { $sum: "$thb" },
              },
            },
          ],
        },
      },
    ]);

    const summary = facetResult?.summary?.[0];
    const totalCount = summary?.totalCount ?? 0;
    const totals = {
      thb: summary?.thb ?? 0,
      usd: summary?.usd ?? 0,
      rub: summary?.rub ?? 0,
    };
    const totalPages = totalCount === 0 ? 1 : Math.ceil(totalCount / q.pageSize);
    const rows = facetResult?.rows ?? [];
    const items = rows.map((doc) => toPublicExpense(doc));
    const byCategory = facetResult?.byCategory ?? [];
    const analytics = buildExpenseAnalytics(byCategory);

    return res.json({
      items,
      page: q.page,
      pageSize: q.pageSize,
      totalCount,
      totalPages,
      totals,
      analytics,
    });
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body ?? {};
    const amountRaw = typeof body.amount === "number" ? body.amount : Number.NaN;
    const currency = body.currency;
    const category = normalizeCategory(body.category);
    const description = normalizeDescription(body.description);

    if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
      return res.status(400).json({ error: "Некорректная сумма" });
    }

    if (!["THB", "USD", "RUB"].includes(currency)) {
      return res.status(400).json({ error: "Некорректная валюта" });
    }

    const today = new Date().toISOString().slice(0, 10);
    const liveFx = await getUsdRates();
    const triple = convertToTriple(amountRaw, currency, liveFx.rates);

    await connectDb();
    const created = await ExpenseModel.create({
      userId: req.userId,
      date: today,
      ...triple,
      category,
      description,
    });

    return res.status(201).json(toPublicExpense(created.toObject()));
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Некорректный id" });
  }

  try {
    const body = req.body ?? {};
    const amountRaw = typeof body.amount === "number" ? body.amount : Number.NaN;
    const currency = body.currency;
    const category = normalizeCategory(body.category);
    const description = normalizeDescription(body.description);
    const date = normalizeExpenseDate(body.date);

    if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
      return res.status(400).json({ error: "Некорректная сумма" });
    }

    if (!["THB", "USD", "RUB"].includes(currency)) {
      return res.status(400).json({ error: "Некорректная валюта" });
    }

    if (!date) {
      return res.status(400).json({ error: "Некорректная дата" });
    }

    const liveFx = await getUsdRates();
    const triple = convertToTriple(amountRaw, currency, liveFx.rates);

    await connectDb();
    const updated = await ExpenseModel.findOneAndUpdate(
      { _id: id, userId: req.userId },
      {
        $set: {
          date,
          ...triple,
          category,
          description,
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: "Запись не найдена" });
    }

    return res.json(toPublicExpense(updated));
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Некорректный id" });
  }

  try {
    await connectDb();
    const deleted = await ExpenseModel.findOneAndDelete({
      _id: id,
      userId: req.userId,
    }).lean();

    if (!deleted) {
      return res.status(404).json({ error: "Запись не найдена" });
    }

    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

export default router;
