const DEFAULT_EXPENSES = [
  { date: "07-Mar-2025", description: "taxi", amount: 24.0 },
  { date: "07-Mar-2025", description: "dinner", amount: 65.5 },
  { date: "07-Mar-2025", description: "hotel", amount: 125.9 },
];

const RECIPIENT_EMAIL = "reembolso@contoso.com";
const EMAIL_SUBJECT = "Solicitação de Reembolso";

let expenses = DEFAULT_EXPENSES.map((item) => ({ ...item }));

const expensesTbody = document.getElementById("expenses-tbody");
const expensesCountEl = document.getElementById("expenses-count");
const expensesTotalEl = document.getElementById("expenses-total");
const resetExpensesBtn = document.getElementById("reset-expenses-btn");

const expenseForm = document.getElementById("expense-form");
const expenseDateInput = document.getElementById("expense-date");
const expenseDescInput = document.getElementById("expense-description");
const expenseAmountInput = document.getElementById("expense-amount");
const formFeedbackEl = document.getElementById("form-feedback");

const agentForm = document.getElementById("agent-form");
const userCommandInput = document.getElementById("user-command");

const statusBadgeEl = document.getElementById("agent-status-badge");
const stepReadEl = document.getElementById("step-read");
const stepToolEl = document.getElementById("step-tool");
const stepDoneEl = document.getElementById("step-done");

const outputEmptyEl = document.getElementById("output-empty");
const outputResultEl = document.getElementById("output-result");
const emailPreviewEl = document.querySelector(".email-preview");
const emailToEl = document.getElementById("email-to");
const emailSubjectEl = document.getElementById("email-subject");
const emailIntroEl = document.getElementById("email-intro");
const emailItemsListEl = document.getElementById("email-items-list");
const emailTotalEl = document.getElementById("email-total");
const finalStatusBoxEl = document.querySelector(".agent-final-status");
const agentFinalMessageEl = document.getElementById("agent-final-message");

function formatAmount(value) {
  return Number(value).toFixed(2);
}

function calculateTotal(items) {
  const sum = items.reduce((acc, item) => acc + item.amount, 0);
  return Number(sum.toFixed(2));
}

function renderExpensesTable() {
  expensesTbody.replaceChildren();

  if (expenses.length === 0) {
    const emptyRow = document.createElement("tr");
    emptyRow.className = "empty-table-row";

    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 4;
    emptyCell.textContent = "Nenhuma despesa cadastrada. Adicione um item abaixo.";
    emptyRow.appendChild(emptyCell);
    expensesTbody.appendChild(emptyRow);
  } else {
    expenses.forEach((expense, index) => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = expense.date;

      const descCell = document.createElement("td");
      descCell.textContent = expense.description;

      const amountCell = document.createElement("td");
      amountCell.className = "col-amount";
      amountCell.textContent = formatAmount(expense.amount);

      const actionCell = document.createElement("td");
      actionCell.className = "col-action";

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-remove";
      removeBtn.dataset.index = String(index);
      removeBtn.textContent = "Remover";
      removeBtn.setAttribute("aria-label", `Remover ${expense.description}`);

      actionCell.appendChild(removeBtn);
      row.append(dateCell, descCell, amountCell, actionCell);
      expensesTbody.appendChild(row);
    });
  }

  expensesCountEl.textContent = String(expenses.length);
  expensesTotalEl.textContent = formatAmount(calculateTotal(expenses));
}

function setStatusBadge(state, label) {
  statusBadgeEl.className = `status-badge status-${state}`;
  statusBadgeEl.textContent = label;
}

function setWorkflowState(stepStates) {
  const map = {
    read: stepReadEl,
    tool: stepToolEl,
    done: stepDoneEl,
  };

  Object.entries(map).forEach(([key, el]) => {
    el.classList.remove("active", "completed");
    if (stepStates[key]) {
      el.classList.add(stepStates[key]);
    }
  });
}

function resetOutputPanel() {
  setStatusBadge("idle", "Aguardando");
  setWorkflowState({});
  outputEmptyEl.classList.remove("hidden");
  outputResultEl.classList.add("hidden");
}

function showValidationError(message) {
  setStatusBadge("error", "Atenção");
  setWorkflowState({ read: "active" });
  outputEmptyEl.classList.add("hidden");
  outputResultEl.classList.remove("hidden");
  emailPreviewEl.classList.add("hidden");
  finalStatusBoxEl.classList.add("is-error");
  agentFinalMessageEl.textContent = message;
}

/**
 * Simula a execução da ferramenta submit_claim(to, subject, body)
 * definida no agente de reembolso.
 */
function simulateSubmitClaim(command, items) {
  const total = calculateTotal(items);

  emailToEl.textContent = RECIPIENT_EMAIL;
  emailSubjectEl.textContent = EMAIL_SUBJECT;
  emailIntroEl.textContent = `Comando recebido: "${command}". Segue a solicitação com os itens discriminados:`;

  emailItemsListEl.replaceChildren();
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.date} | ${item.description} — ${formatAmount(item.amount)}`;
    emailItemsListEl.appendChild(li);
  });

  emailTotalEl.textContent = formatAmount(total);

  emailPreviewEl.classList.remove("hidden");
  finalStatusBoxEl.classList.remove("is-error");
  agentFinalMessageEl.textContent =
    `Solicitação concluída! A ferramenta submit_claim enviou o reembolso de ${items.length} ` +
    `item(ns), totalizando ${formatAmount(total)}, para ${RECIPIENT_EMAIL}.`;
}

function runAgentSimulation(command) {
  const trimmedCommand = command.trim();

  if (!trimmedCommand) {
    showValidationError("Informe um comando para o agente antes de executar.");
    userCommandInput.focus();
    return;
  }

  if (expenses.length === 0) {
    showValidationError("Adicione pelo menos uma despesa na tabela para gerar o reembolso.");
    expenseDateInput.focus();
    return;
  }

  setStatusBadge("running", "Processando...");
  setWorkflowState({ read: "completed", tool: "active" });

  simulateSubmitClaim(trimmedCommand, expenses);

  outputEmptyEl.classList.add("hidden");
  outputResultEl.classList.remove("hidden");
  setStatusBadge("success", "Concluído");
  setWorkflowState({ read: "completed", tool: "completed", done: "completed" });
}

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formFeedbackEl.textContent = "";

  const dateValue = expenseDateInput.value.trim();
  const descValue = expenseDescInput.value.trim();
  const amountValue = Number.parseFloat(expenseAmountInput.value);

  if (!dateValue || !descValue || Number.isNaN(amountValue) || amountValue <= 0) {
    formFeedbackEl.textContent = "Preencha data, descrição e um valor maior que zero.";
    return;
  }

  expenses.push({
    date: dateValue,
    description: descValue,
    amount: Number(amountValue.toFixed(2)),
  });

  renderExpensesTable();
  expenseForm.reset();
  expenseDateInput.focus();
});

expensesTbody.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement) || !target.classList.contains("btn-remove")) {
    return;
  }

  const index = Number.parseInt(target.dataset.index || "-1", 10);
  if (index >= 0 && index < expenses.length) {
    expenses.splice(index, 1);
    renderExpensesTable();
  }
});

resetExpensesBtn.addEventListener("click", () => {
  expenses = DEFAULT_EXPENSES.map((item) => ({ ...item }));
  formFeedbackEl.textContent = "";
  renderExpensesTable();
  resetOutputPanel();
});

agentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runAgentSimulation(userCommandInput.value);
});

renderExpensesTable();

