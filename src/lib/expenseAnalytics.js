import { getCategoryColor } from "./expenseCategoryColors.js";

function categoryLabel(category) {
  if (category === null) return "Другое";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function distributePercentages(amounts) {
  const total = amounts.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return amounts.map(() => 0);

  const exact = amounts.map((amount) => (amount / total) * 100);
  const floored = exact.map((value) => Math.floor(value));
  let remainder = 100 - floored.reduce((sum, value) => sum + value, 0);
  const byFraction = exact
    .map((value, index) => ({ index, fraction: value - floored[index] }))
    .sort((a, b) => b.fraction - a.fraction);

  for (let i = 0; i < remainder; i++) {
    floored[byFraction[i % byFraction.length].index] += 1;
  }

  return floored;
}

export function buildExpenseAnalytics(groups) {
  const withSpend = groups.filter((group) => group.thb > 0);
  if (withSpend.length === 0) return [];

  const sorted = [...withSpend].sort((a, b) => b.thb - a.thb);
  const percentages = distributePercentages(sorted.map((group) => group.thb));

  return sorted.map((group, index) => ({
    category: group._id,
    label: categoryLabel(group._id),
    percentage: percentages[index],
    color: getCategoryColor(group._id),
  }));
}
