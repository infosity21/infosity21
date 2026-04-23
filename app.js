const appState = {
  expenses: JSON.parse(localStorage.getItem("site_expenses") || "[]"),
  materials: JSON.parse(localStorage.getItem("site_materials") || "[]"),
};

const expenseTableBody = document.querySelector("#expenseTable tbody");
const materialTableBody = document.querySelector("#materialTable tbody");

const totalExpense = document.getElementById("totalExpense");
const totalPurchased = document.getElementById("totalPurchased");
const totalUsed = document.getElementById("totalUsed");
const totalRemaining = document.getElementById("totalRemaining");

const formatNumber = (num) => Number(num || 0).toFixed(2);

function save() {
  localStorage.setItem("site_expenses", JSON.stringify(appState.expenses));
  localStorage.setItem("site_materials", JSON.stringify(appState.materials));
}

function removeExpense(index) {
  appState.expenses.splice(index, 1);
  save();
  render();
}

function removeMaterial(index) {
  appState.materials.splice(index, 1);
  save();
  render();
}

function renderExpenses() {
  expenseTableBody.innerHTML = "";
  appState.expenses.forEach((item, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.date}</td>
      <td>${item.category}</td>
      <td>${item.description}</td>
      <td>₹${formatNumber(item.amount)}</td>
      <td><button class="inline-delete" data-expense-index="${index}">કાઢી નાખો</button></td>
    `;
    expenseTableBody.appendChild(row);
  });
}

function renderMaterials() {
  materialTableBody.innerHTML = "";
  appState.materials.forEach((item, index) => {
    const balance = Number(item.purchased || 0) - Number(item.used || 0);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.date}</td>
      <td>${item.name}</td>
      <td>${formatNumber(item.purchased)}</td>
      <td>${formatNumber(item.used)}</td>
      <td>${formatNumber(balance)}</td>
      <td>${item.unit}</td>
      <td><button class="inline-delete" data-material-index="${index}">કાઢી નાખો</button></td>
    `;
    materialTableBody.appendChild(row);
  });
}

function renderSummary() {
  const expenseSum = appState.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const purchasedSum = appState.materials.reduce((sum, item) => sum + Number(item.purchased || 0), 0);
  const usedSum = appState.materials.reduce((sum, item) => sum + Number(item.used || 0), 0);

  totalExpense.textContent = formatNumber(expenseSum);
  totalPurchased.textContent = formatNumber(purchasedSum);
  totalUsed.textContent = formatNumber(usedSum);
  totalRemaining.textContent = formatNumber(purchasedSum - usedSum);
}

function render() {
  renderExpenses();
  renderMaterials();
  renderSummary();
}

function addExpense() {
  const date = document.getElementById("expenseDate").value;
  const category = document.getElementById("expenseCategory").value.trim();
  const description = document.getElementById("expenseDescription").value.trim();
  const amount = Number(document.getElementById("expenseAmount").value);

  if (!date || !category || !description || Number.isNaN(amount) || amount <= 0) {
    alert("મહેરબાની કરીને ખર્ચના બધા ફિલ્ડ સાચા રીતે भरो.");
    return;
  }

  appState.expenses.push({ date, category, description, amount });
  save();
  render();

  document.getElementById("expenseCategory").value = "";
  document.getElementById("expenseDescription").value = "";
  document.getElementById("expenseAmount").value = "";
}

function addMaterial() {
  const date = document.getElementById("materialDate").value;
  const name = document.getElementById("materialName").value.trim();
  const purchased = Number(document.getElementById("materialPurchased").value || 0);
  const used = Number(document.getElementById("materialUsed").value || 0);
  const unit = document.getElementById("materialUnit").value.trim();

  if (!date || !name || !unit || Number.isNaN(purchased) || Number.isNaN(used) || purchased < 0 || used < 0) {
    alert("મહેરબાની કરીને સામગ્રીના બધા ફિલ્ડ સાચા રીતે भरो.");
    return;
  }

  appState.materials.push({ date, name, purchased, used, unit });
  save();
  render();

  document.getElementById("materialName").value = "";
  document.getElementById("materialPurchased").value = "";
  document.getElementById("materialUsed").value = "";
  document.getElementById("materialUnit").value = "";
}

function generatePdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const projectName = document.getElementById("projectName").value.trim() || "નામ વિનાનું પ્રોજેક્ટ";
  const location = document.getElementById("projectLocation").value.trim() || "N/A";

  doc.setFontSize(16);
  doc.text("Construction Site Report", 14, 15);
  doc.setFontSize(11);
  doc.text(`Project: ${projectName}`, 14, 23);
  doc.text(`Location: ${location}`, 14, 29);

  doc.autoTable({
    startY: 36,
    head: [["Date", "Category", "Description", "Amount (INR)"]],
    body: appState.expenses.map((e) => [e.date, e.category, e.description, formatNumber(e.amount)]),
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 10,
    head: [["Date", "Material", "Purchased", "Used", "Balance", "Unit"]],
    body: appState.materials.map((m) => {
      const balance = Number(m.purchased || 0) - Number(m.used || 0);
      return [m.date, m.name, formatNumber(m.purchased), formatNumber(m.used), formatNumber(balance), m.unit];
    }),
  });

  const expenseSum = appState.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const purchasedSum = appState.materials.reduce((sum, item) => sum + Number(item.purchased || 0), 0);
  const usedSum = appState.materials.reduce((sum, item) => sum + Number(item.used || 0), 0);
  const remaining = purchasedSum - usedSum;

  doc.text(`Total Expense: INR ${formatNumber(expenseSum)}`, 14, doc.lastAutoTable.finalY + 15);
  doc.text(`Total Purchased: ${formatNumber(purchasedSum)}`, 14, doc.lastAutoTable.finalY + 21);
  doc.text(`Total Used: ${formatNumber(usedSum)}`, 14, doc.lastAutoTable.finalY + 27);
  doc.text(`Total Remaining: ${formatNumber(remaining)}`, 14, doc.lastAutoTable.finalY + 33);

  doc.save("construction-site-report.pdf");
}

function clearAll() {
  if (!confirm("શું તમે ખરેખર બધી માહિતી સાફ કરવા માંગો છો?")) return;
  appState.expenses = [];
  appState.materials = [];
  save();
  render();
}

document.getElementById("addExpenseBtn").addEventListener("click", addExpense);
document.getElementById("addMaterialBtn").addEventListener("click", addMaterial);
document.getElementById("downloadPdfBtn").addEventListener("click", generatePdf);
document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("clearAllBtn").addEventListener("click", clearAll);

document.addEventListener("click", (event) => {
  if (event.target.matches("[data-expense-index]")) {
    removeExpense(Number(event.target.dataset.expenseIndex));
  }
  if (event.target.matches("[data-material-index]")) {
    removeMaterial(Number(event.target.dataset.materialIndex));
  }
});

render();
