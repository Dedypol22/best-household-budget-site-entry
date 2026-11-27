// Every page of the site as an HTML string, built from the data in data.js and the small
// in-memory state main.js keeps. All interpolated values pass through esc().

import { household, income, budget, history, transactions, bills, goals } from './data.js';
import { barChart, hbarChart, donutChart } from './charts.js';

const MINUS = '−';

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

export function group(n) {
  return Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rp(n) {
  return (n < 0 ? MINUS : '') + 'Rp ' + group(n);
}

export function pct(n) {
  const fixed = Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1);
  return fixed.replace('.', ',') + '%';
}

function diffText(d) {
  if (Math.round(d) === 0) return 'On plan';
  return (d > 0 ? '+' : MINUS) + 'Rp ' + group(d);
}

function diffClass(d) {
  if (Math.round(d) === 0) return 'diff-neutral';
  return d > 0 ? 'diff-under' : 'diff-over';
}

function barWidth(value) {
  return Math.max(0, Math.min(100, value)).toFixed(1) + '%';
}

function spendingCategories() {
  return budget.categories.filter((category) => category.key !== 'savings');
}

function categoryByName(name) {
  return budget.categories.find((category) => category.name === name);
}

export function budgetPlannedTotal(planned) {
  return budget.categories.reduce((sum, category) => sum + (Number(planned[category.key]) || 0), 0);
}

export function savingsRate(planned) {
  const savings = Number(planned.savings) || 0;
  return income.total > 0 ? (savings / income.total) * 100 : 0;
}

export function plannerAllocated(allocations) {
  return spendingCategories().reduce((sum, category) => sum + (Number(allocations[category.key]) || 0), 0);
}

export function totalGoalBalance(state) {
  return goals.items.reduce((sum, goal) => {
    const extra = Math.min(state.goalExtra[goal.key] || 0, goal.target - goal.current);
    return sum + goal.current + Math.max(0, extra);
  }, 0);
}

export function transactionRows(state) {
  const search = (state.txSearch || '').trim().toLowerCase();
  const category = state.txCategory || 'All';
  const rows = [...state.added, ...transactions.items].filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const matchesSearch =
      search === '' ||
      item.description.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
  const sort = state.txSort || { key: 'date', dir: 'desc' };
  rows.sort((a, b) => {
    let result;
    if (sort.key === 'amount') {
      result = a.amount - b.amount;
    } else {
      result = a.date.localeCompare(b.date);
    }
    if (result === 0) result = a.id.localeCompare(b.id);
    return sort.dir === 'asc' ? result : -result;
  });
  return rows;
}

export function ledgerspent(state) {
  return transactions.listedTotal + state.added.reduce((sum, item) => sum + (item.kind === 'spending' ? item.amount : 0), 0);
}

export function novemberSpent(state) {
  return budget.totals.actualSpending + state.added.reduce((sum, item) => sum + (item.kind === 'spending' ? item.amount : 0), 0);
}

function kpiCard(label, value, unit, month, compare, tone) {
  return `<article class="card kpi ${tone || ''}">
    <p class="kpi-label">${esc(label)}</p>
    <p class="kpi-value">${esc(value)}</p>
    <p class="kpi-unit">${esc(unit)} · ${esc(month)}</p>
    <p class="kpi-compare">${esc(compare)}</p>
  </article>`;
}

export function home(state) {
  const cats = spendingCategories()
    .slice()
    .sort((a, b) => b.actual - a.actual);
  const top = cats.slice(0, 5);
  const latest = [...transactions.items].slice(-5).reverse();
  const upcoming = [...bills.december].sort((a, b) => a.dueKey.localeCompare(b.dueKey)).slice(0, 4);
  const chart = barChart(
    [
      { name: 'Income', color: '#5c7f8c', values: history.months.map((m) => m.income) },
      { name: 'Spending', color: '#c9831a', values: history.months.map((m) => m.spending) },
    ],
    { labels: history.months.map((m) => m.label), yMax: 15000000, step: 3000000, title: 'Income and spending, Jan–Nov 2026' },
  );
  const bars = hbarChart(
    spendingCategories().map((category) => ({ label: category.name, planned: category.planned, actual: category.actual })),
    { title: 'November spending: actual against planned', max: 3500000 },
  );

  return `<section class="hero">
    <p class="eyebrow">Household budget · ${esc(household.asOf)}</p>
    <h1>${esc(household.name)}</h1>
    <p class="tagline">${esc(household.tagline)}</p>
    <p class="hero-meta">${esc(household.location)} · ${esc(household.members)} · rented house</p>
  </section>

  <section aria-labelledby="kpi-title">
    <h2 id="kpi-title" class="section-title">November 2026 at a glance</h2>
    <div class="kpi-grid">
      ${kpiCard('Income', rp(income.total), 'November 2026', 'three sources', 'Same as October (Rp 12.500.000)', 'tone-slate')}
      ${kpiCard('Spent', rp(budget.totals.actualSpending), 'November 2026, savings excluded', 'eight envelopes', 'Rp 38.000 more than October', 'tone-amber')}
      ${kpiCard('Saved', rp(budget.totals.saved), 'November 2026, savings rate 17,2%', 'income minus spending', 'Rp 38.000 less than October', 'tone-green')}
      ${kpiCard('Emergency fund', '62% of target', 'November 2026', 'of Rp 62.000.000', 'Rp 38.400.000 held · 60% at end of October', 'tone-green')}
    </div>
  </section>

  <section class="grid-two">
    <figure class="card chart-card">
      <figcaption>
        <h2 class="card-title">Income against spending</h2>
        <p class="card-note">Household records, January to November 2026. June includes a Rp 800.000 holiday bonus.</p>
      </figcaption>
      ${chart}
    </figure>
    <figure class="card chart-card">
      <figcaption>
        <h2 class="card-title">Where November's money went</h2>
        <p class="card-note">Household records, November 2026. Planned is the envelope; actual is what was spent.</p>
      </figcaption>
      ${bars}
    </figure>
  </section>

  <section class="grid-three">
    <div class="card">
      <h2 class="card-title">Top spending categories</h2>
      <ol class="link-list">
        ${top
          .map(
            (category) => `<li><a href="#/budget"><span>${esc(category.name)}</span><span class="amount">${esc(rp(category.actual))}</span></a></li>`,
          )
          .join('')}
      </ol>
      <a class="card-link" href="#/budget">Open the November budget →</a>
    </div>
    <div class="card">
      <h2 class="card-title">Latest transactions</h2>
      <ul class="link-list">
        ${latest
          .map(
            (item) => `<li><a href="#/transactions"><span>${esc(item.day)} · ${esc(item.description)}</span><span class="amount">${esc(item.kind === 'income' ? '+' : '')}${esc(rp(item.amount))}</span></a></li>`,
          )
          .join('')}
      </ul>
      <a class="card-link" href="#/transactions">See all transactions →</a>
    </div>
    <div class="card">
      <h2 class="card-title">Upcoming bills</h2>
      <ul class="link-list">
        ${upcoming
          .map((bill) => {
            const status = state.billStatus[bill.id] || bill.status;
            return `<li><a href="#/bills"><span>${esc(bill.due)} · ${esc(bill.name)}</span><span class="amount ${status === 'paid' ? 'amount-paid' : ''}">${status === 'paid' ? 'Paid' : esc(rp(bill.amount))}</span></a></li>`;
          })
          .join('')}
      </ul>
      <a class="card-link" href="#/bills">All December bills →</a>
    </div>
  </section>

  <section class="card about-card">
    <h2 class="card-title">About this budget</h2>
    <p>${esc(household.about)}</p>
    <p class="card-note">Data source: Household records, November 2026. The budget total for the month is Rp 10.348.000 of spending plus a Rp 1.800.000 savings transfer.</p>
  </section>`;
}

export function budgetView(state) {
  const plannedTotal = budgetPlannedTotal(state.planned);
  const actualTotal = budget.totals.actualIncludingSavings;
  const remaining = plannedTotal - actualTotal;
  const rate = savingsRate(state.planned);
  const rows = budget.categories
    .map((category) => {
      const planned = Number(state.planned[category.key]) || 0;
      const diff = planned - category.actual;
      const progress = planned > 0 ? (category.actual / planned) * 100 : 0;
      return `<tr>
        <th scope="row">${esc(category.name)}<span class="row-note">${esc(category.note)}</span></th>
        <td><label class="sr-only" for="planned-${category.key}">Planned amount for ${esc(category.name)}</label>
          <input class="planned-input" id="planned-${category.key}" data-key="${category.key}" type="number" inputmode="numeric" min="0" step="50000" value="${planned}" aria-label="Planned amount for ${esc(category.name)}">
        </td>
        <td class="num">${esc(rp(category.actual))}</td>
        <td class="num ${diffClass(diff)}" data-diff="${category.key}">${esc(diffText(diff))}</td>
        <td>
          <div class="progress" aria-hidden="true"><span data-bar="${category.key}" style="width:${barWidth(progress)}"></span></div>
          <span class="progress-label" data-prog="${category.key}">${esc(pct(progress))} of plan</span>
        </td>
      </tr>`;
    })
    .join('');

  return `<section>
    <p class="eyebrow">Budget · ${esc(budget.month)}</p>
    <h1>November 2026 budget</h1>
    <p class="lede">Nine envelopes: eight for spending and one transfer to savings. Planned amounts can be edited here; the totals and the planning rate follow as you type.</p>
  </section>

  <section class="stat-row">
    <div class="card stat"><span class="stat-label">Planned</span><strong id="budget-planned">${esc(rp(plannedTotal))}</strong><span class="stat-note">live total of the nine envelopes</span></div>
    <div class="card stat"><span class="stat-label">Actual</span><strong>${esc(rp(actualTotal))}</strong><span class="stat-note">spending Rp 10.348.000 + savings Rp 1.800.000</span></div>
    <div class="card stat"><span class="stat-label">Remaining</span><strong id="budget-remaining">${esc(rp(remaining))}</strong><span class="stat-note">planned minus actual, this month</span></div>
  </section>

  <section class="card">
    <h2 class="card-title">Planned against actual, category by category</h2>
    <div class="table-wrap">
      <table class="data-table budget-table">
        <thead><tr><th scope="col">Category</th><th scope="col">Planned</th><th scope="col">Actual</th><th scope="col">Under / over</th><th scope="col">Progress</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr>
          <th scope="row">Total</th>
          <td class="num" id="budget-planned-foot">${esc(rp(plannedTotal))}</td>
          <td class="num">${esc(rp(actualTotal))}</td>
          <td class="num ${diffClass(remaining)}" id="budget-diff-foot">${esc(diffText(remaining))}</td>
          <td><div class="progress" aria-hidden="true"><span id="budget-total-bar" style="width:${barWidth((actualTotal / plannedTotal) * 100)}"></span></div><span class="progress-label" id="budget-total-prog">${esc(pct((actualTotal / plannedTotal) * 100))} of plan</span></td>
        </tr></tfoot>
      </table>
    </div>
    <p class="card-note">Actual includes the Rp 1.800.000 savings transfer. “Under / over” is planned minus actual: green means the envelope held, red means it was overspent.</p>
  </section>

  <section class="card meter-card">
    <h2 class="card-title">Savings rate</h2>
    <div class="meter-head"><strong id="budget-rate">${esc(pct(rate))}</strong><span>of income transferred to savings · planning rate</span></div>
    <div class="meter" role="img" aria-label="Planning savings rate ${esc(pct(rate))}"><span id="budget-rate-bar" style="width:${barWidth((rate / 30) * 100)}"></span><i class="meter-target" title="20% reference"></i></div>
    <p class="card-note">The actual November savings rate was 17,2% (Rp 2.152.000 of Rp 12.500.000). The thin marker sits at 20%, the household's reference point, not a rule.</p>
  </section>`;
}

const plannerMax = {
  housing: 5000000,
  food: 6500000,
  transport: 2500000,
  utilities: 2000000,
  school: 3000000,
  health: 1500000,
  entertainment: 1500000,
  misc: 1500000,
};

export function plannerView(state) {
  const allocations = state.planner.allocations;
  const incomeValue = state.planner.income;
  const allocated = plannerAllocated(allocations);
  const remaining = incomeValue - allocated;
  const saved = remaining;
  const rate = incomeValue > 0 ? (saved / incomeValue) * 100 : 0;
  const over = allocated > incomeValue;

  const controls = spendingCategories()
    .map((category) => {
      const max = plannerMax[category.key] || 2000000;
      const value = Number(allocations[category.key]) || 0;
      return `<div class="planner-row">
        <label for="range-${category.key}">${esc(category.name)}</label>
        <input type="range" id="range-${category.key}" data-key="${category.key}" min="0" max="${max}" step="50000" value="${value}" aria-label="${esc(category.name)} slider">
        <input type="number" class="planner-number" id="num-${category.key}" data-key="${category.key}" min="0" max="${max}" step="50000" value="${value}" aria-label="${esc(category.name)} amount">
      </div>`;
    })
    .join('');

  const applied = state.planApplied
    ? `<div class="notice notice-ok" id="planner-confirm" role="status">
        <strong>December 2026 plan saved in this session.</strong>
        <span>Income ${esc(rp(state.planApplied.income))} · allocated ${esc(rp(state.planApplied.allocated))} · savings ${esc(rp(state.planApplied.savings))} (${esc(pct(state.planApplied.rate))}). Nothing is sent anywhere; the plan lives in memory until the tab closes.</span>
      </div>`
    : '<div id="planner-confirm" class="notice notice-quiet" role="status">No December plan saved yet. Move the sliders, then apply the plan.</div>';

  return `<section>
    <p class="eyebrow">Tool · December planning</p>
    <h1>Budget planner</h1>
    <p class="lede">Set the income the household expects, divide it across the eight spending envelopes, and let savings be whatever is left. The figures start from the November plan.</p>
  </section>

  <section class="card planner-card">
    <div class="planner-income">
      <label for="planner-income">Expected monthly income</label>
      <input type="number" id="planner-income" min="0" step="50000" value="${incomeValue}">
      <span class="input-hint">Default: Rp 12.500.000, the November income.</span>
    </div>
    <div class="planner-controls">${controls}</div>
  </section>

  <section class="stat-row">
    <div class="card stat"><span class="stat-label">Allocated</span><strong id="planner-allocated">${esc(rp(allocated))}</strong><span class="stat-note">the eight spending envelopes</span></div>
    <div class="card stat"><span class="stat-label">Remaining to allocate</span><strong id="planner-remaining">${esc(rp(Math.max(0, remaining)))}</strong><span class="stat-note">income not yet given a job</span></div>
    <div class="card stat"><span class="stat-label">Projected savings</span><strong id="planner-savings">${esc(rp(saved))}</strong><span class="stat-note" id="planner-rate">${esc(pct(rate))} of income</span></div>
  </section>

  <div id="planner-warning" class="notice notice-warn" role="alert"${over ? '' : ' hidden'}>Allocated is more than income by <strong id="planner-excess">${esc(rp(allocated - incomeValue))}</strong>. Bring one envelope down or raise the income before applying.</div>

  <section class="card apply-card">
    <div>
      <h2 class="card-title">Apply as December plan</h2>
      <p class="card-note">Saves the current income and envelope amounts in this browser session and shows the December totals.</p>
    </div>
    <button type="button" class="button" id="planner-apply">Apply as December plan</button>
  </section>
  ${applied}`;
}

const txCategoryOptions = [
  'Income',
  'Housing',
  'Food & groceries',
  'Transport',
  'Utilities',
  'School & kids',
  'Health',
  'Entertainment',
  'Miscellaneous',
  'Savings transfer',
];

function sortMark(state, key) {
  if (!state.txSort || state.txSort.key !== key) return '↕';
  return state.txSort.dir === 'asc' ? '↑' : '↓';
}

export function transactionsView(state) {
  const rows = transactionRows(state);
  const shown = rows.reduce((sum, item) => sum + item.amount, 0);
  const spendingShown = rows.reduce((sum, item) => sum + (item.kind === 'spending' ? item.amount : 0), 0);

  return `<section>
    <p class="eyebrow">Ledger · November 2026</p>
    <h1>Transactions</h1>
    <p class="lede">Search the recent rows, narrow them by category, sort by date or amount, or add a transaction of your own. Added rows stay in this session and update the spent total.</p>
  </section>

  <section class="stat-row">
    <div class="card stat"><span class="stat-label">November spent, all spending</span><strong id="tx-spent-total">${esc(rp(novemberSpent(state)))}</strong><span class="stat-note">budget ledger, including spending not listed below</span></div>
    <div class="card stat"><span class="stat-label">Income received</span><strong>${esc(rp(income.total))}</strong><span class="stat-note">three payments in November 2026</span></div>
    <div class="card stat"><span class="stat-label">Rows in the ledger</span><strong id="tx-count">${transactions.items.length + state.added.length}</strong><span class="stat-note">recent rows, newest first</span></div>
  </section>

  <section class="card">
    <h2 class="card-title">Find a transaction</h2>
    <div class="filter-row">
      <div class="field"><label for="tx-search">Search description or category</label><input type="search" id="tx-search" placeholder="e.g. groceries" value="${esc(state.txSearch || '')}"></div>
      <div class="field"><label for="tx-category">Category</label>
        <select id="tx-category">
          ${['All', ...txCategoryOptions].map((name) => `<option value="${esc(name)}"${name === state.txCategory ? ' selected' : ''}>${esc(name)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th scope="col"><button type="button" class="sort-button" data-sort="date">Date <span aria-hidden="true">${sortMark(state, 'date')}</span></button></th>
          <th scope="col">Description</th>
          <th scope="col">Category</th>
          <th scope="col"><button type="button" class="sort-button" data-sort="amount">Amount <span aria-hidden="true">${sortMark(state, 'amount')}</span></button></th>
        </tr></thead>
        <tbody id="tx-body">${transactionRowsMarkup(rows)}</tbody>
        <tfoot><tr><th scope="row">Shown rows</th><td colspan="2"><span id="tx-shown-count">${rows.length}</span> rows · spending <span id="tx-shown-spent">${esc(rp(spendingShown))}</span></td><td class="num" id="tx-shown-total">${esc(rp(shown))}</td></tr></tfoot>
      </table>
    </div>
    <p class="card-note">All figures: Household records, November 2026. The budget total above also counts earlier November spending that is not in this recent-rows list; the footer totals only the rows shown.</p>
  </section>

  <section class="card">
    <h2 class="card-title">Add a transaction</h2>
    <form id="tx-form" class="add-form" novalidate>
      <div class="field"><label for="tx-date">Date</label><input type="date" id="tx-date" name="date" value="2026-11-27" required></div>
      <div class="field field-wide"><label for="tx-description">Description</label><input type="text" id="tx-description" name="description" placeholder="e.g. Market vegetables" maxlength="80" required></div>
      <div class="field"><label for="tx-category-new">Category</label>
        <select id="tx-category-new" name="category">${spendingCategories().map((category) => `<option value="${esc(category.name)}">${esc(category.name)}</option>`).join('')}</select>
      </div>
      <div class="field"><label for="tx-amount">Amount (Rp)</label><input type="number" id="tx-amount" name="amount" min="1000" step="1000" placeholder="150000" required></div>
      <button type="submit" class="button">Add transaction</button>
    </form>
    <p class="form-message" id="tx-message" role="status"></p>
  </section>`;
}

export function transactionRowsMarkup(rows) {
  if (rows.length === 0) {
    return '<tr><td colspan="4" class="empty-row">No transactions match this search and category. Clear the filters to see the ledger again.</td></tr>';
  }
  return rows
    .map(
      (item) => `<tr>
        <td class="nowrap">${esc(item.day || item.date)}</td>
        <td>${esc(item.description)}</td>
        <td>${esc(item.category)}</td>
        <td class="num ${item.kind === 'income' ? 'amount-income' : ''}">${item.kind === 'income' ? '+' : ''}${esc(rp(item.amount))}</td>
      </tr>`,
    )
    .join('');
}

export function goalsView(state) {
  const total = totalGoalBalance(state);
  const cards = goals.items
    .map((goal) => {
      const extra = Math.max(0, Math.min(state.goalExtra[goal.key] || 0, goal.target - goal.current));
      const current = goal.current + extra;
      const ratio = (current / goal.target) * 100;
      const reached = current >= goal.target;
      return `<article class="card goal-card" data-goal-card="${goal.key}">
        <div class="goal-head"><h2 class="card-title">${esc(goal.name)}</h2><span class="badge ${reached ? 'badge-reached' : ''}" data-goal-state="${goal.key}">${reached ? 'Goal reached' : 'In progress'}</span></div>
        <p class="goal-amount"><strong data-goal-current="${goal.key}">${esc(rp(current))}</strong> of ${esc(rp(goal.target))}</p>
        <div class="progress progress-lg" role="img" aria-label="${esc(goal.name)} ${esc(pct(ratio))} of target"><span data-goal-bar="${goal.key}" style="width:${barWidth(ratio)};background:${goal.color}"></span></div>
        <p class="goal-percent"><span data-goal-percent="${goal.key}">${esc(pct(ratio))}</span> of target · ${esc(goal.detail)}</p>
        <div class="goal-actions">
          <button type="button" class="button button-small" data-goal="${goal.key}" data-add="100000"${reached ? ' disabled' : ''}>+Rp 100.000</button>
          <button type="button" class="button button-small button-ghost" data-goal="${goal.key}" data-add="500000"${reached ? ' disabled' : ''}>+Rp 500.000</button>
        </div>
      </article>`;
    })
    .join('');

  const donut = donutChart(
    goals.items.map((goal) => {
      const extra = Math.max(0, Math.min(state.goalExtra[goal.key] || 0, goal.target - goal.current));
      return { label: goal.name, value: goal.current + extra, color: goal.color };
    }),
    { title: 'Savings funds on 30 November 2026' },
  );

  return `<section>
    <p class="eyebrow">Savings · November 2026</p>
    <h1>Savings goals</h1>
    <p class="lede">Three funds hold the household's savings. Add money to any fund to see the bar move; every addition is capped at that fund's target.</p>
  </section>

  <section class="card goal-summary">
    <div><span class="stat-label">Total saved across all funds</span><strong id="goals-total">${esc(rp(total))}</strong></div>
    <p class="card-note">Opened 1 January 2026 with Rp 30.528.000; Rp 25.272.000 saved from January to November 2026. Household records, November 2026.</p>
  </section>

  <section class="goal-grid">${cards}</section>

  <figure class="card chart-card">
    <figcaption>
      <h2 class="card-title">How the funds are split</h2>
      <p class="card-note">Household records, 30 November 2026. Emergency Rp 38.400.000, education Rp 12.600.000, holiday Rp 4.800.000.</p>
    </figcaption>
    ${donut}
  </figure>`;
}

export function billsView(state) {
  const list = [...bills.december].sort((a, b) => a.dueKey.localeCompare(b.dueKey));
  const statusOf = (bill) => state.billStatus[bill.id] || bill.status;
  const due = bills.decemberTotal;
  const paid = list.filter((bill) => statusOf(bill) === 'paid').reduce((sum, bill) => sum + bill.amount, 0);
  const outstanding = due - paid;
  const next = list.find((bill) => statusOf(bill) === 'unpaid');
  const rows = list
    .map((bill) => {
      const status = statusOf(bill);
      return `<tr>
        <td class="nowrap">${esc(bill.due)}</td>
        <th scope="row">${esc(bill.name)}<span class="row-note">${esc(bill.category)}</span></th>
        <td class="num">${esc(rp(bill.amount))}</td>
        <td><span class="badge ${status === 'paid' ? 'badge-paid' : 'badge-unpaid'}">${status === 'paid' ? 'Paid' : 'Unpaid'}</span></td>
        <td><button type="button" class="button button-small ${status === 'paid' ? 'button-ghost' : ''}" data-bill="${bill.id}">${status === 'paid' ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`;
    })
    .join('');

  return `<section>
    <p class="eyebrow">Bills · December 2026</p>
    <h1>Bills &amp; reminders</h1>
    <p class="lede">Six bills are expected in December 2026. Mark one paid to move it out of the outstanding total; the buttons work in memory only and send nothing anywhere.</p>
  </section>

  <section class="stat-row">
    <div class="card stat"><span class="stat-label">Total due in December</span><strong id="bills-due">${esc(rp(due))}</strong><span class="stat-note">six bills, ${esc(bills.month || 'December 2026')}</span></div>
    <div class="card stat"><span class="stat-label">Already paid</span><strong id="bills-paid">${esc(rp(paid))}</strong><span class="stat-note">health insurance premium, paid early</span></div>
    <div class="card stat"><span class="stat-label">Outstanding</span><strong id="bills-outstanding">${esc(rp(outstanding))}</strong><span class="stat-note">still to pay before its due date</span></div>
  </section>

  <section class="card">
    <h2 class="card-title">Next bill due</h2>
    <p class="next-bill" id="bills-next">${next ? `${esc(next.due)} · ${esc(next.name)} · ${esc(rp(next.amount))}` : 'Every December bill is marked paid.'}</p>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th scope="col">Due</th><th scope="col">Bill</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th scope="row" colspan="2">December total</th><td class="num">${esc(rp(due))}</td><td colspan="2">paid ${esc(rp(paid))} · outstanding ${esc(rp(outstanding))}</td></tr></tfoot>
      </table>
    </div>
    <p class="card-note">Household records, December 2026. Rent is the first bill of the month, due 02 Dec 2026.</p>
  </section>

  <section class="card">
    <h2 class="card-title">November 2026 — everything paid</h2>
    <ul class="bill-history">
      ${bills.november
        .map((bill) => `<li><span>${esc(bill.due)} · ${esc(bill.name)}</span><span class="bill-history-right">${esc(rp(bill.amount))} <span class="badge badge-paid">Paid</span></span></li>`)
        .join('')}
    </ul>
    <p class="card-note">All five November bills were paid in full. Household records, November 2026.</p>
  </section>`;
}
