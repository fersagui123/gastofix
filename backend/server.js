import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// "Base de datos" en memoria (para el prototipo)
let expenses = [];
let currentId = 1;

// Función de ayuda para convertir string -> Date (o null)
function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

// GET /api/v1/expenses
app.get("/api/v1/expenses", (req, res) => {
  const { from, to } = req.query;

  let result = [...expenses];

  const fromDate = parseDate(from);
  const toDate = parseDate(to);

  if (fromDate) {
    result = result.filter((e) => new Date(e.date) >= fromDate);
  }
  if (toDate) {
    result = result.filter((e) => new Date(e.date) <= toDate);
  }

  res.json(result);
});

// POST /api/v1/expenses
app.post("/api/v1/expenses", (req, res) => {
  const { amount, category, description, date, user_id } = req.body;

  if (!amount || !category || !date) {
    return res.status(400).json({
      message: "amount, category y date son obligatorios",
    });
  }

  const newExpense = {
    id: currentId++,
    user_id: user_id ?? 1,
    amount: Number(amount),
    category,
    description: description ?? "",
    date,
  };

  expenses.push(newExpense);

  res.status(201).json({
    ...newExpense,
    message: "Expense created successfully",
  });
});

// GET /api/v1/expenses/summary
app.get("/api/v1/expenses/summary", (req, res) => {
  const { from, to } = req.query;

  let filtered = [...expenses];
  const fromDate = parseDate(from);
  const toDate = parseDate(to);

  if (fromDate) {
    filtered = filtered.filter((e) => new Date(e.date) >= fromDate);
  }
  if (toDate) {
    filtered = filtered.filter((e) => new Date(e.date) <= toDate);
  }

  const userId = 1;

  const totalAmount = filtered.reduce((sum, e) => sum + e.amount, 0);

  const totalsByCategory = {};
  filtered.forEach((e) => {
    if (!totalsByCategory[e.category]) {
      totalsByCategory[e.category] = 0;
    }
    totalsByCategory[e.category] += e.amount;
  });

  const totalByCategoryArray = Object.entries(totalsByCategory).map(
    ([category, total]) => ({ category, total })
  );

  res.json({
    user_id: userId,
    totalAmount,
    currency: "GTQ",
    totalByCategory: totalByCategoryArray,
  });
});

// Arrancar servidor
app.listen(PORT, () => {
  console.log(`GastoFix API running on http://localhost:${PORT}`);
});
