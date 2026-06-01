import cors from "cors";
import express from "express";
import { connectDb } from "./config/db.js";
import authRouter from "./routes/auth.js";
import expensesRouter from "./routes/expenses.js";
import fxRouter from "./routes/fx.js";

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/expenses", expensesRouter);
app.use("/api/fx", fxRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

async function start() {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
