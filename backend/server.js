
import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Expense file location
const filePath = path.join(process.cwd(), "expenses.json");

// Read expenses
const readExpenses = () => {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
};

// Save expenses
const saveExpenses = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "AI Expense Tracker API is running"
    });
});

// GET - Display all expenses
app.get("/expenses", (req, res) => {
    const expenses = readExpenses();
    res.json(expenses);
});

// POST - Add a new expense
app.post("/expenses", (req, res) => {
    const expenses = readExpenses();

    const newExpense = {
        id: Date.now(),
        ...req.body
    };

    expenses.push(newExpense);
    saveExpenses(expenses);

    res.json(newExpense);
});

// PUT - Update an expense
app.put("/expenses/:id", (req, res) => {
    const expenses = readExpenses();

    const updated = expenses.map(exp =>
        exp.id == req.params.id
            ? { ...exp, ...req.body }
            : exp
    );

    saveExpenses(updated);
    res.json(updated);
});

// DELETE - Delete an expense
app.delete("/expenses/:id", (req, res) => {
    const expenses = readExpenses();

    const updated = expenses.filter(
        exp => exp.id != req.params.id
    );

    saveExpenses(updated);
    res.json({
        message: "Expense deleted successfully"
    });
});
app.delete("/expenses", (req, res) => {
    saveExpenses([]);
    res.json({ message: "All transactions cleared" });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
