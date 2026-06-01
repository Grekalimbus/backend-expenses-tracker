import mongoose from "mongoose";

const categories = [
  "еда",
  "магазин",
  "транспорт",
  "здоровье",
  "квартира",
  "алкоголь",
  "отдых",
  "сигареты",
];

const ExpenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true },
    thb: { type: Number, required: true },
    usd: { type: Number, required: true },
    rub: { type: Number, required: true },
    category: { type: String, enum: categories, default: null },
    description: { type: String, default: null },
  },
  { timestamps: true }
);

ExpenseSchema.index({ userId: 1, date: -1, createdAt: -1 });

export const ExpenseModel = mongoose.models.Expense ?? mongoose.model("Expense", ExpenseSchema);
