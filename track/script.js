let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editingIndex = -1;

// ===== Save to LocalStorage =====
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

// ===== Render Expenses =====
function renderExpenses() {
  const expenseList = document.getElementById("expenseList");
  expenseList.innerHTML = "";

  expenses.forEach((exp, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${exp.title}</td>
      <td>$${exp.amount}</td>
      <td>${exp.category}</td>
      <td class="actions">
        <button class="edit" onclick="editExpense(${index})">Edit</button>
        <button class="delete" onclick="deleteExpense(${index})">Delete</button>
      </td>
    `;
    expenseList.appendChild(row);
  });
}

// ===== Add or Update Expense =====
document.getElementById("expenseForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const title = document.getElementById("title").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;

  if (editingIndex === -1) {
    expenses.push({ title, amount, category });
  } else {
    expenses[editingIndex] = { title, amount, category };
    editingIndex = -1;
  }

  saveExpenses();
  renderExpenses();
  updateTotal();
  updateCharts();
  this.reset();
});

// ===== Edit Expense =====
function editExpense(index) {
  const exp = expenses[index];
  document.getElementById("title").value = exp.title;
  document.getElementById("amount").value = exp.amount;
  document.getElementById("category").value = exp.category;
  editingIndex = index;
}

// ===== Delete Expense =====
function deleteExpense(index) {
  expenses.splice(index, 1);
  saveExpenses();
  renderExpenses();
  updateTotal();
  updateCharts();
}

// ===== Delete All Expenses =====
document.getElementById("deleteAllBtn").addEventListener("click", function() {
  if (confirm("Are you sure you want to delete all expenses?")) {
    expenses = [];
    saveExpenses();
    renderExpenses();
    updateTotal();
    updateCharts();
  }
});

// ===== Update Total =====
function updateTotal() {
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  document.getElementById("totalAmount").innerText = `Total: $${total}`;
}

// ===== Filter Expenses =====
document.getElementById("filterForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const category = document.getElementById("filterCategory").value;
  const results = document.getElementById("filterResults");
  results.innerHTML = "";

  let filtered = category === "All" ? expenses : expenses.filter(exp => exp.category === category);

  filtered.forEach(exp => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${exp.title}</td>
      <td>$${exp.amount}</td>
      <td>${exp.category}</td>
    `;
    results.appendChild(row);
  });
});

// ===== Show Section =====
function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.add("hidden"));
  document.getElementById(sectionId).classList.remove("hidden");
}

// ===== Charts =====
let categoryChart, trendChart;

function updateCharts() {
  // Destroy old charts
  if (categoryChart) categoryChart.destroy();
  if (trendChart) trendChart.destroy();

  // Category Chart
  const categories = {};
  expenses.forEach(exp => {
    categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
  });

  categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "pie",
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories),
        backgroundColor: ["#ff6384","#36a2eb","#ffce56","#4bc0c0","#9966ff"]
      }]
    }
  });

  // Trend Chart
  trendChart = new Chart(document.getElementById("trendChart"), {
    type: "line",
    data: {
      labels: expenses.map((_, i) => i + 1),
      datasets: [{
        label: "Expenses Over Time",
        data: expenses.map(exp => exp.amount),
        borderColor: "#0ff",
        backgroundColor: "rgba(0,255,255,0.2)",
        fill: true
      }]
    }
  });
}

// ===== Init =====
renderExpenses();
updateTotal();
updateCharts();
