const CATEGORY_COLORS = {
  алкоголь: "#3b82f6",
  транспорт: "#2563eb",
  еда: "#10b981",
  магазин: "#8b5cf6",
  здоровье: "#06b6d4",
  квартира: "#f59e0b",
  отдых: "#ec4899",
  сигареты: "#94a3b8",
};

export const UNCATEGORIZED_COLOR = "#6366f1";

export function getCategoryColor(category) {
  if (category === null) return UNCATEGORIZED_COLOR;
  return CATEGORY_COLORS[category] ?? UNCATEGORIZED_COLOR;
}
