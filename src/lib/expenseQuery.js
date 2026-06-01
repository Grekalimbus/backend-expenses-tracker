import mongoose from "mongoose";
import { normalizeExpenseDate } from "./expensePayload.js";

const VALID_CATEGORY = new Set([
  "еда",
  "магазин",
  "транспорт",
  "здоровье",
  "квартира",
  "алкоголь",
  "отдых",
  "сигареты",
]);

export function parseCategoriesParam(raw) {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => VALID_CATEGORY.has(s));
}

export function parseExpenseListQuery(userId, searchParams) {
  const fromRaw = searchParams.get("from")?.trim() ?? "";
  const toRaw = searchParams.get("to")?.trim() ?? "";
  if (!fromRaw || !toRaw) {
    return { ok: false, error: "Укажите параметры from и to (YYYY-MM-DD)" };
  }

  const fromNorm = normalizeExpenseDate(fromRaw);
  const toNorm = normalizeExpenseDate(toRaw);
  if (!fromNorm || !toNorm) {
    return { ok: false, error: "Некорректный диапазон дат (ожидается YYYY-MM-DD)" };
  }
  if (fromNorm > toNorm) {
    return { ok: false, error: "Дата «с» не может быть позже даты «по»" };
  }

  const pageRaw = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const pageSizeRaw = Number.parseInt(searchParams.get("pageSize") ?? "10", 10);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const pageSizeUncapped =
    Number.isFinite(pageSizeRaw) && pageSizeRaw >= 1 ? Math.floor(pageSizeRaw) : 10;
  const pageSize = Math.min(10, Math.max(1, pageSizeUncapped));

  const categories = parseCategoriesParam(searchParams.get("categories"));

  return {
    ok: true,
    query: {
      userObjectId: new mongoose.Types.ObjectId(userId),
      from: fromNorm,
      to: toNorm,
      categories,
      page,
      pageSize,
    },
  };
}
