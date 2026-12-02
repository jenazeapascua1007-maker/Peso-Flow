
const $ = id => document.getElementById(id);

const money = value =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
  }).format(value);

let transactions = [];

try {
  const saved = JSON.parse(
    localStorage.getItem("pesoFlowTransactions")
  );

  if (Array.isArray(saved)) transactions = saved;
} catch {
  transactions = [];
}

let savingsGoal =
  Number(localStorage.getItem("pesoFlowGoal")) || 0;

$("today").textContent = new Date().toLocaleDateString("en-PH", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

$("goal").value = savingsGoal || "";

function saveData() {
  localStorage.setItem(
    "pesoFlowTransactions",
    JSON.stringify(transactions)
  );

  localStorage.setItem(
    "pesoFlowGoal",
    String(savingsGoal)
  );
}

function showToast(message) {
  const toast = $("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getTotals() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses
  };
}

function updateDashboard() {
  const totals = getTotals();

  $("balance").textContent = money(totals.balance);
  $("income").textContent = money(totals.income);
  $("expenses").textContent = money(totals.expenses);

  const max = Math.max(
    totals.income,
    totals.expenses,
    1
  );

  $("incomeBar").style.width =
    (totals.income / max * 100) + "%";

  $("expenseBar").style.width =
    (totals.expenses / max * 100) + "%";

  $("incomeChartValue").textContent = money(totals.income);
  $("expenseChartValue").textContent = money(totals.expenses);

  const progress = savingsGoal > 0
    ? Math.max(
        0,
        Math.min(100, totals.balance / savingsGoal * 100)
      )
    : 0;

  $("progressText").textContent = progress.toFixed(1) + "%";
  $("progressFill").style.width = progress + "%";

  if (!savingsGoal) {
    $("goalMessage").textContent =
      "Set a savings goal to begin!";
  } else if (progress >= 100) {
    $("goalMessage").textContent =
      "🎉 Congratulations! You reached your goal!";
  } else {
    $("goalMessage").textContent =
      money(Math.max(0, savingsGoal - totals.balance)) +
      " left to reach your savings goal.";
  }
}

function renderTransactions() {
  const list = $("transactionList");
  list.innerHTML = "";

  const filter = $("filter").value;

  const filtered = transactions.filter(t =>
    filter === "all" || t.type === filter
  );

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty">
        <span>💰</span>
        No transactions yet.<br>
        Add your first transaction above!
      </div>
    `;
    return;
  }

  filtered.slice().reverse().forEach(t => {
    const item = document.createElement("div");
    item.className = "transaction";

    const icon = document.createElement("div");
    icon.className = "transaction-icon";
    icon.textContent =
      t.type === "income" ? "💵" : "🛍️";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("h3");
    title.textContent = t.description;

    const date = document.createElement("small");
    date.textContent = t.date;

    info.append(title, date);

    const amount = document.createElement("div");
    amount.className =
      "transaction-amount " +
      (t.type === "income" ? "green" : "red");

    amount.textContent =
      (t.type === "income" ? "+" : "-") +
      money(t.amount);

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";

    del.addEventListener("click", () => {
      if (!confirm("Delete this transaction?")) return;

      transactions = transactions.filter(
        x => x.id !== t.id
      );

      saveData();
      render();
      showToast("Transaction deleted.");
    });

    item.append(icon, info, amount, del);
    list.appendChild(item);
  });
}

function render() {
  updateDashboard();
  renderTransactions();
}

$("transactionForm").addEventListener("submit", event => {
  event.preventDefault();

  const description = $("description").value.trim();
  const amount = Number($("amount").value);
  const type = $("type").value;

  if (
    !description ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    showToast("Please enter a valid description and amount.");
    return;
  }

  transactions.push({
    id: Date.now() + Math.random(),
    description,
    amount,
    type,
    date: new Date().toLocaleString("en-PH")
  });

  saveData();
  render();

  event.target.reset();

  createCoins();

  showToast(
    type === "income"
      ? "💚 Income successfully added!"
      : "🛍️ Expense successfully recorded!"
  );
});

$("filter").addEventListener("change", renderTransactions);

$("goal").addEventListener("change", () => {
  const value = Number($("goal").value);

  if (!Number.isFinite(value) || value < 0) {
    showToast("Please enter a valid savings goal.");
    $("goal").value = savingsGoal || "";
    return;
  }

  savingsGoal = value;
  saveData();
  updateDashboard();

  showToast("🎯 Savings goal updated!");
});

$("clearAll").addEventListener("click", () => {
  if (!transactions.length) {
    showToast("No transactions to clear.");
    return;
  }

  if (
    confirm(
      "Are you sure? This will delete all transaction history."
    )
  ) {
    transactions = [];
    saveData();
    render();
    showToast("All transactions cleared.");
  }
});

function createCoins() {
  const symbols = ["₱", "💰", "🪙"];

  for (let i = 0; i < 16; i++) {
    const coin = document.createElement("div");

    coin.className = "coin";
    coin.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    coin.style.left = Math.random() * 100 + "vw";
    coin.style.fontSize =
      (20 + Math.random() * 18) + "px";

    coin.style.animationDuration =
      (3 + Math.random() * 3) + "s";

    coin.style.animationDelay =
      (Math.random() * .8) + "s";

    document.body.appendChild(coin);

    setTimeout(() => coin.remove(), 7000);
  }
}

render();
