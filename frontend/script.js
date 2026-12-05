if (localStorage.getItem("expenseFlowLoggedIn") !== "true") {
    window.location.href = "login.html";
}

const API = "http://127.0.0.1:8000/expenses";

const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const editIdInput = document.getElementById("editId");
const typeInput = document.getElementById("type");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let expenses = [];
let categoryChart;
let overviewChart;

// Categories for Income and Expenses
const expenseCategories = [
    "Food",
    "Travel",
    "Shopping",
    "Education",
    "Entertainment",
    "Health",
    "Other"
];

const incomeCategories = [
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Gift",
    "Other"
];

// Set today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Show messages
function showMessage(message, success = true) {
    const element = document.getElementById("message");
    element.textContent = message;
    element.style.color = success ? "green" : "red";
}

// Change categories based on transaction type
function updateCategories() {
    const isIncome = typeInput.value === "income";

    const categories = isIncome
        ? incomeCategories
        : expenseCategories;

    categoryInput.innerHTML =
        '<option value="">Select Category</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryInput.appendChild(option);
    });

    submitBtn.textContent = isIncome
        ? "Add Income"
        : "Add Expense";
}

// Listen for transaction type changes
typeInput.addEventListener("change", updateCategories);

// Load transactions from backend
async function loadExpenses() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Could not load transactions");
        }

        expenses = await response.json();

        displayExpenses();
        updateDashboard();
        updateCharts();

    } catch (error) {
        showMessage("Cannot connect to backend. Check your server.", false);
        console.error(error);
    }
}

// Add or update transaction
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const transaction = {
        title: titleInput.value.trim(),
        amount: Number(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value,
        type: typeInput.value
    };

    if (
        !transaction.title ||
        !transaction.category ||
        !transaction.date ||
        transaction.amount <= 0
    ) {
        showMessage("Please enter valid transaction details.", false);
        return;
    }

    const id = editIdInput.value;

    try {
        const response = await fetch(
            id ? `${API}/${id}` : API,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(transaction)
            }
        );

        if (!response.ok) {
            throw new Error("Request failed");
        }

        showMessage(
            id
                ? "Transaction updated successfully!"
                : transaction.type === "income"
                    ? "Income added successfully!"
                    : "Expense added successfully!"
        );

        resetForm();
        await loadExpenses();

    } catch (error) {
        showMessage("Unable to save transaction.", false);
        console.error(error);
    }
});

// Display transactions
function displayExpenses() {
    const list = document.getElementById("expenseList");
    list.innerHTML = "";

    expenses.forEach(transaction => {
        const row = document.createElement("tr");

        const type = transaction.type || "expense";

        const values = [
            transaction.title,
            (type === "income" ? "Income - " : "Expense - ") +
                transaction.category,
            transaction.date,
            (type === "income" ? "+" : "-") +
                "₹" + Number(transaction.amount).toLocaleString("en-IN")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.onclick = () => editExpense(transaction.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteExpense(transaction.id);

        actions.append(editButton, deleteButton);
        row.appendChild(actions);

        list.appendChild(row);
    });
}

// Edit transaction
function editExpense(id) {
    const transaction = expenses.find(
        item => String(item.id) === String(id)
    );

    if (!transaction) return;

    editIdInput.value = transaction.id;
    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;

    typeInput.value = transaction.type || "expense";
    updateCategories();

    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    submitBtn.textContent =
        transaction.type === "income"
            ? "Update Income"
            : "Update Expense";

    cancelBtn.hidden = false;

    form.scrollIntoView({ behavior: "smooth" });
}

// Delete transaction
async function deleteExpense(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        showMessage("Transaction deleted successfully!");
        await loadExpenses();

    } catch (error) {
        showMessage("Unable to delete transaction.", false);
        console.error(error);
    }
}

// Reset form
function resetForm() {
    form.reset();

    editIdInput.value = "";
    typeInput.value = "expense";

    updateCategories();

    dateInput.value = new Date().toISOString().split("T")[0];

    cancelBtn.hidden = true;
}

// Cancel editing
cancelBtn.addEventListener("click", () => {
    resetForm();
    showMessage("Editing cancelled.");
});

// Update dashboard
function updateDashboard() {
    const totalIncome = expenses
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalExpenses = expenses
        .filter(item => item.type !== "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const balance = totalIncome - totalExpenses;

    document.getElementById("income").textContent =
        "₹" + totalIncome.toLocaleString("en-IN");

    document.getElementById("expense").textContent =
        "₹" + totalExpenses.toLocaleString("en-IN");

    document.getElementById("balance").textContent =
        "₹" + balance.toLocaleString("en-IN");
}

// Update charts
function updateCharts() {
    const expenseItems = expenses.filter(
        item => item.type !== "income"
    );

    const categories = {};

    expenseItems.forEach(item => {
        categories[item.category] =
            (categories[item.category] || 0) +
            Number(item.amount);
    });

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    data: Object.values(categories),
                    backgroundColor: [
                        "#7165d8",
                        "#36a2a0",
                        "#f4ad55",
                        "#e66c86",
                        "#5594d5",
                        "#9b78bd"
                    ]
                }]
            },
            options: {
                responsive: true
            }
        }
    );

    if (overviewChart) {
        overviewChart.destroy();
    }

    const totalExpenses = expenseItems.reduce(
        (sum, item) => sum + Number(item.amount),
        0
    );

    overviewChart = new Chart(
        document.getElementById("overviewChart"),
        {
            type: "bar",
            data: {
                labels: ["Total Expenses"],
                datasets: [{
                    label: "Expenses",
                    data: [totalExpenses],
                    backgroundColor: "#7165d8"
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );
}

// Generate AI Spending Insights
function generateInsights() {
    const result = document.getElementById("insightsResult");

    const expenseItems = expenses.filter(
        item => item.type !== "income"
    );

    if (expenseItems.length === 0) {
        result.textContent = "Add some expenses first to generate insights.";
        return;
    }

    const total = expenseItems.reduce(
        (sum, item) => sum + Number(item.amount),
        0
    );

    const categoryTotals = {};

    expenseItems.forEach(item => {
        categoryTotals[item.category] =
            (categoryTotals[item.category] || 0) +
            Number(item.amount);
    });

    const highestCategory = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0];

    const average = total / expenseItems.length;

    const highestExpense = [...expenseItems].sort(
        (a, b) => Number(b.amount) - Number(a.amount)
    )[0];

    const insights = [
        `Total spending: ₹${total.toFixed(2)}`,
        `Highest spending category: ${highestCategory[0]} (₹${highestCategory[1].toFixed(2)})`,
        `Average expense: ₹${average.toFixed(2)}`,
        `Your highest single expense is ${highestExpense.title} (₹${Number(highestExpense.amount).toFixed(2)}).`,
        `Suggestion: Review your ${highestCategory[0]} spending and look for opportunities to save.`
    ];

    result.innerHTML = "";

    insights.forEach(insight => {
        const paragraph = document.createElement("p");
        paragraph.textContent = "💡 " + insight;
        paragraph.style.margin = "12px 0";
        result.appendChild(paragraph);
    });
}

// Initialize application
updateCategories();
loadExpenses();
async function clearAllTransactions() {
    if (!confirm("Delete all transactions?")) return;

    await fetch(API, {
        method: "DELETE"
    });

    await loadExpenses();
    alert("All transactions cleared!");
}
