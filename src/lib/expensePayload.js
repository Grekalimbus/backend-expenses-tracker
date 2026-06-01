const CATEGORY_SET = new Set([
  "еда",
  "магазин",
  "транспорт",
  "здоровье",
  "квартира",
  "алкоголь",
  "отдых",
  "сигареты",
]);

export function normalizeDescription(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (!normalized) return null;
  return normalized.slice(0, 180);
}

export function normalizeCategory(value) {
  if (typeof value !== "string") return null;
  if (!CATEGORY_SET.has(value)) return null;
  return value;
}

export function normalizeExpenseDate(value) {
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, mo, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return s;
}

export function toPublicExpense(expense) {
  return {
    id: expense._id.toString(),
    date: expense.date,
    thb: expense.thb,
    usd: expense.usd,
    rub: expense.rub,
    category: expense.category ?? null,
    description: expense.description ?? null,
  };
}
