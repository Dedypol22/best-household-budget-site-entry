// The router and every control. Page state lives here in memory for the visit: the edited
// planned amounts, the planner, added transactions, goal additions and bill statuses. Nothing
// is written to localStorage and nothing is fetched.

import { income, budget, transactions, bills, goals } from './data.js';
import {
  home,
  budgetView,
  plannerView,
  transactionsView,
  goalsView,
  billsView,
  transactionRows,
  transactionRowsMarkup,
  budgetPlannedTotal,
  plannerAllocated,
  savingsRate,
  totalGoalBalance,
  novemberSpent,
  rp,
  pct,
} from './views.js';

const app = document.getElementById('app');
const menuButton = document.getElementById('menu-toggle');
const siteNav = document.getElementById('site-nav');

const spendingCategories = budget.categories.filter((category) => category.key !== 'savings');

let addedCounter = 0;

const state = {
  planned: Object.fromEntries(budget.categories.map((category) => [category.key, category.planned])),
  planner: {
    income: income.total,
    allocations: Object.fromEntries(spendingCategories.map((category) => [category.key, category.planned])),
  },
  planApplied: null,
  added: [],
  goalExtra: Object.fromEntries(goals.items.map((goal) => [goal.key, 0])),
  billStatus: Object.fromEntries(bills.december.map((bill) => [bill.id, bill.status])),
  txSearch: '',
  txCategory: 'All',
  txSort: { key: 'date', dir: 'desc' },
};

const pages = {
  '#/': { title: 'Home', view: home },
  '#/budget': { title: 'November budget', view: budgetView },
  '#/planner': { title: 'Budget planner', view: plannerView },
  '#/transactions': { title: 'Transactions', view: transactionsView },
  '#/goals': { title: 'Savings goals', view: goalsView },
  '#/bills': { title: 'Bills & reminders', view: billsView },
};

function currentRoute() {
  const raw = location.hash || '#/';
  if (raw === '#/') return raw;
  return raw.split('?')[0].replace(/\/+$/, '') || '#/';
}

function closeMenu() {
  siteNav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const page = pages[route];
  if (page) {
    document.title = `${page.title} · Hartono Household Budget`;
    app.innerHTML = page.view(state);
    wire(route);
  } else {
    document.title = 'Page not found · Hartono Household Budget';
    app.innerHTML = `<section class="card"><p class="eyebrow">Not found</p><h1>That page does not exist</h1>
      <p class="lede">Use one of the six pages in the header: home, budget, planner, transactions, goals or bills.</p>
      <p><a class="button" href="#/">Back to the dashboard</a></p></section>`;
  }
  closeMenu();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

function diffClass(value) {
  if (Math.round(value) === 0) return 'diff-neutral';
  return value > 0 ? 'diff-under' : 'diff-over';
}

function diffLabel(value) {
  if (Math.round(value) === 0) return 'On plan';
  return (value > 0 ? '+' : '−') + 'Rp ' + Math.abs(Math.round(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function updateBudget() {
  const total = budgetPlannedTotal(state.planned);
  const actual = budget.totals.actualIncludingSavings;
  const remaining = total - actual;
  const rate = savingsRate(state.planned);

  const plannedTop = document.getElementById('budget-planned');
  const plannedFoot = document.getElementById('budget-planned-foot');
  const remainingEl = document.getElementById('budget-remaining');
  if (plannedTop) plannedTop.textContent = rp(total);
  if (plannedFoot) plannedFoot.textContent = rp(total);
  if (remainingEl) {
    remainingEl.textContent = rp(remaining);
    remainingEl.className = diffClass(remaining);
  }
  document.querySelectorAll('[data-diff]').forEach((cell) => {
    const category = budget.categories.find((item) => item.key === cell.dataset.diff);
    const planned = Number(state.planned[category.key]) || 0;
    const diff = planned - category.actual;
    cell.textContent = diffLabel(diff);
    cell.className = 'num ' + diffClass(diff);
  });
  document.querySelectorAll('[data-bar]').forEach((bar) => {
    const category = budget.categories.find((item) => item.key === bar.dataset.bar);
    const planned = Number(state.planned[category.key]) || 0;
    const progress = planned > 0 ? (category.actual / planned) * 100 : 0;
    bar.style.width = Math.max(0, Math.min(100, progress)).toFixed(1) + '%';
  });
  document.querySelectorAll('[data-prog]').forEach((label) => {
    const category = budget.categories.find((item) => item.key === label.dataset.prog);
    const planned = Number(state.planned[category.key]) || 0;
    const progress = planned > 0 ? (category.actual / planned) * 100 : 0;
    label.textContent = pct(progress) + ' of plan';
  });

  const totalBar = document.getElementById('budget-total-bar');
  const totalProg = document.getElementById('budget-total-prog');
  const totalDiff = document.getElementById('budget-diff-foot');
  if (totalBar) totalBar.style.width = Math.max(0, Math.min(100, (actual / total) * 100)).toFixed(1) + '%';
  if (totalProg) totalProg.textContent = pct((actual / total) * 100) + ' of plan';
  if (totalDiff) {
    totalDiff.textContent = diffLabel(remaining);
    totalDiff.className = 'num ' + diffClass(remaining);
  }

  const rateEl = document.getElementById('budget-rate');
  const rateBar = document.getElementById('budget-rate-bar');
  if (rateEl) rateEl.textContent = pct(rate);
  if (rateBar) rateBar.style.width = Math.max(0, Math.min(100, (rate / 30) * 100)).toFixed(1) + '%';
}

function updatePlanner() {
  const allocated = plannerAllocated(state.planner.allocations);
  const expected = state.planner.income;
  const remaining = expected - allocated;
  const rate = expected > 0 ? (remaining / expected) * 100 : 0;
  const over = allocated > expected;

  const allocatedEl = document.getElementById('planner-allocated');
  const remainingEl = document.getElementById('planner-remaining');
  const savingsEl = document.getElementById('planner-savings');
  const rateEl = document.getElementById('planner-rate');
  if (allocatedEl) allocatedEl.textContent = rp(allocated);
  if (remainingEl) remainingEl.textContent = rp(Math.max(0, remaining));
  if (savingsEl) {
    savingsEl.textContent = rp(remaining);
    savingsEl.className = over ? 'diff-over' : '';
  }
  if (rateEl) rateEl.textContent = pct(rate) + ' of income';

  const warning = document.getElementById('planner-warning');
  const excess = document.getElementById('planner-excess');
  if (warning) warning.hidden = !over;
  if (excess) excess.textContent = rp(allocated - expected);
}

function wirePlanner() {
  const incomeInput = document.getElementById('planner-income');
  incomeInput.addEventListener('input', () => {
    const value = Math.max(0, Math.min(100000000, Number(incomeInput.value) || 0));
    state.planner.income = value;
    updatePlanner();
  });

  document.querySelectorAll('.planner-row input[data-key]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.key;
      const max = Number(input.max);
      const value = Math.max(0, Math.min(max, Number(input.value) || 0));
      state.planner.allocations[key] = value;
      document.querySelectorAll(`.planner-row input[data-key="${key}"]`).forEach((sibling) => {
        if (sibling !== input) sibling.value = String(value);
      });
      updatePlanner();
    });
  });

  document.getElementById('planner-apply').addEventListener('click', () => {
    const allocated = plannerAllocated(state.planner.allocations);
    const savings = state.planner.income - allocated;
    state.planApplied = {
      income: state.planner.income,
      allocated,
      savings,
      rate: state.planner.income > 0 ? (savings / state.planner.income) * 100 : 0,
      allocations: { ...state.planner.allocations },
    };
    render();
  });
}

function txTotals(rows) {
  return rows.reduce(
    (acc, item) => {
      acc.all += item.amount;
      if (item.kind === 'spending') acc.spending += item.amount;
      return acc;
    },
    { all: 0, spending: 0 },
  );
}

function updateTransactions() {
  const body = document.getElementById('tx-body');
  if (!body) return;
  const rows = transactionRows(state);
  body.innerHTML = transactionRowsMarkup(rows);
  const totals = txTotals(rows);
  const count = document.getElementById('tx-shown-count');
  const spent = document.getElementById('tx-shown-spent');
  const total = document.getElementById('tx-shown-total');
  if (count) count.textContent = String(rows.length);
  if (spent) spent.textContent = rp(totals.spending);
  if (total) total.textContent = rp(totals.all);
}

function updateTxCards() {
  const spentEl = document.getElementById('tx-spent-total');
  const countEl = document.getElementById('tx-count');
  if (spentEl) spentEl.textContent = rp(novemberSpent(state));
  if (countEl) countEl.textContent = String(transactions.items.length + state.added.length);
}

function wireTransactions() {
  const search = document.getElementById('tx-search');
  search.addEventListener('input', () => {
    state.txSearch = search.value;
    updateTransactions();
  });

  const category = document.getElementById('tx-category');
  category.addEventListener('change', () => {
    state.txCategory = category.value;
    updateTransactions();
  });

  document.querySelectorAll('.sort-button').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.sort;
      if (state.txSort.key === key) {
        state.txSort = { key, dir: state.txSort.dir === 'asc' ? 'desc' : 'asc' };
      } else {
        state.txSort = { key, dir: key === 'amount' ? 'desc' : 'desc' };
      }
      document.querySelectorAll('.sort-button').forEach((other) => {
        const mark = other.querySelector('span');
        if (mark) mark.textContent = '↕';
      });
      const ownMark = button.querySelector('span');
      if (ownMark) ownMark.textContent = state.txSort.dir === 'asc' ? '↑' : '↓';
      updateTransactions();
    });
  });

  const form = document.getElementById('tx-form');
  const message = document.getElementById('tx-message');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const date = document.getElementById('tx-date').value;
    const description = document.getElementById('tx-description').value.trim();
    const categoryName = document.getElementById('tx-category-new').value;
    const amount = Number(document.getElementById('tx-amount').value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || description.length === 0 || !Number.isFinite(amount) || amount < 1000) {
      message.textContent = 'Add a date, a description and an amount of at least Rp 1.000.';
      message.className = 'form-message form-error';
      return;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const parts = date.split('-').map(Number);
    const day = String(parts[2]).padStart(2, '0') + ' ' + months[parts[1] - 1];
    addedCounter += 1;
    state.added.unshift({
      id: 'added-' + String(addedCounter).padStart(2, '0'),
      date,
      day,
      description,
      category: categoryName,
      amount: Math.round(amount),
      kind: 'spending',
    });
    document.getElementById('tx-description').value = '';
    document.getElementById('tx-amount').value = '';
    message.textContent = `Added “${description}” (${rp(amount)}) to ${categoryName}. The spent total now includes it.`;
    message.className = 'form-message form-ok';
    state.txSort = { key: 'date', dir: 'desc' };
    document.querySelectorAll('.sort-button').forEach((other) => {
      const mark = other.querySelector('span');
      if (mark) mark.textContent = other.dataset.sort === 'date' ? '↓' : '↕';
    });
    updateTransactions();
    updateTxCards();
  });
}

function updateGoalCard(goal) {
  const extra = Math.max(0, Math.min(state.goalExtra[goal.key] || 0, goal.target - goal.current));
  const current = goal.current + extra;
  const ratio = (current / goal.target) * 100;
  const reached = current >= goal.target;
  const currentEl = document.querySelector(`[data-goal-current="${goal.key}"]`);
  const bar = document.querySelector(`[data-goal-bar="${goal.key}"]`);
  const percent = document.querySelector(`[data-goal-percent="${goal.key}"]`);
  const badge = document.querySelector(`[data-goal-state="${goal.key}"]`);
  if (currentEl) currentEl.textContent = rp(current);
  if (bar) bar.style.width = Math.max(0, Math.min(100, ratio)).toFixed(1) + '%';
  if (percent) percent.textContent = pct(ratio);
  if (badge) {
    badge.textContent = reached ? 'Goal reached' : 'In progress';
    badge.className = 'badge' + (reached ? ' badge-reached' : '');
  }
  document.querySelectorAll(`[data-goal="${goal.key}"]`).forEach((button) => {
    button.disabled = reached;
  });
}

function wireGoals() {
  document.querySelectorAll('[data-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.goal;
      const add = Number(button.dataset.add);
      const goal = goals.items.find((item) => item.key === key);
      if (!goal) return;
      const room = goal.target - goal.current;
      const current = state.goalExtra[key] || 0;
      state.goalExtra[key] = Math.min(room, current + add);
      updateGoalCard(goal);
      const total = document.getElementById('goals-total');
      if (total) total.textContent = rp(totalGoalBalance(state));
    });
  });
}

function wireBills() {
  document.querySelectorAll('[data-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.bill;
      state.billStatus[id] = state.billStatus[id] === 'paid' ? 'unpaid' : 'paid';
      render();
    });
  });
}

function wire(route) {
  if (route === '#/budget') {
    document.querySelectorAll('.planned-input').forEach((input) => {
      input.addEventListener('input', () => {
        state.planned[input.dataset.key] = Math.max(0, Number(input.value) || 0);
        updateBudget();
      });
    });
  } else if (route === '#/planner') {
    wirePlanner();
  } else if (route === '#/transactions') {
    wireTransactions();
  } else if (route === '#/goals') {
    wireGoals();
  } else if (route === '#/bills') {
    wireBills();
  }
}

menuButton.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', render);
render();
