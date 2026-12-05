# ExpenseFlow — AI Expense Tracker

ExpenseFlow is a small expense and income tracking project with a browser-based dashboard and a Node.js/Express API.

## Features

- Add, edit, and delete income and expense transactions
- View income, expenses, and balance totals
- Group transactions by category and view charts
- See spending summaries, such as total and average spending and the highest spending category
- Use a simple demo sign-up and login flow

The spending insights are calculated from your transactions in the browser; this project does not connect to an AI service. The sign-up and login demo stores information in browser local storage and is not secure authentication for a real service.

## Technologies

- HTML, CSS, and JavaScript
- Node.js and Express
- JSON file storage

## Run locally

### 1. Start the backend

Open a terminal in the project folder and run:

```bash
cd backend
npm install
npm start
```

The API runs at `http://localhost:8000`.

### 2. Open the frontend

In VS Code, use the Live Server extension to open `frontend/login.html` in your browser. The dashboard connects to the backend at `http://127.0.0.1:8000/expenses`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/expenses` | List transactions |
| POST | `/expenses` | Add a transaction |
| PUT | `/expenses/:id` | Update a transaction |
| DELETE | `/expenses/:id` | Delete a transaction |
| DELETE | `/expenses` | Delete all transactions |

Transactions are stored in `backend/expenses.json`. Use sample data in a public repository; don’t publish private financial records.