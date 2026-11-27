# Hartono Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun rank · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457/Dedypol22/best-household-budget-site-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun reward · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457/Dedypol22/best-household-budget-site-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for a fictional family of four in Bandung, Indonesia: two parents, two
school-age children and a rented house, keeping their November 2026 budget in rupiah. It is a
complete little tool rather than a brochure: a dashboard, an editable monthly budget, a planner
for December, a searchable transaction ledger, three savings goals and a bill reminder list.

## The pages

| Page | What it does |
| --- | --- |
| `#/` Home | Four KPIs for November 2026, an income-vs-spending chart for January to November, a category chart, top spending categories, the latest transactions and upcoming bills. |
| `#/budget` November budget | All nine envelopes with planned, actual, under/over and progress. Planned amounts are editable and the totals and planning rate follow as you type. |
| `#/planner` Budget planner | An income field and eight envelope sliders. Shows allocated, unallocated income, projected savings and savings rate, warns when the envelopes exceed income, and saves a December plan in memory. |
| `#/transactions` Transactions | Live search, category filter, sortable date and amount columns, and an add-transaction form that prepends a row and updates the November spent total. |
| `#/goals` Savings goals | Emergency, education and holiday funds with progress bars, percent of target and +Rp 100.000 / +Rp 500.000 buttons capped at each target. |
| `#/bills` Bills & reminders | Six December bills with due dates, status toggles and a summary; November is shown as fully paid. |

Every page is reachable from the header and the footer on a desktop or a phone. There are no
webfonts, remote images or network calls: the charts are hand-rolled SVG, the data lives in
`app/data.js`, and all page state is kept in memory for the visit.

## Run it

Node 22 or newer, no packages, no build step.

```sh
node serve.ts                 # serves app/ on http://localhost:8080
node serve.ts --port 8090     # another port
```

Open `http://localhost:8080/` and follow the hash routes. To produce the hand-in folder the way
the grader does:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` to `out/` and writes `out/dossier.json` with
`vendor/makefun-frontend.ts`. Running it twice from any working directory writes the same bytes.

## Structure

- `app/index.html` — shell, header navigation, footer. It loads `app/main.js` as a module.
- `app/style.css` — the visual system: warm green and amber on off-white, dark slate text.
- `app/data.js` — every figure: income, the nine budget categories, the eleven-month history,
  the transaction ledger, the December bills and the three savings goals.
- `app/charts.js` — `barChart`, `hbarChart` and `donutChart`, pure functions returning SVG.
- `app/views.js` — the HTML for each page, with escaping for interpolated values.
- `app/main.js` — the hash router, the in-memory state and every control.
- `main.ts`, `serve.ts` — the hand-in program and the local static server.
- `shots.json` — the four screenshot definitions.

## Data

All amounts are in Indonesian rupiah and are the fictional household's own ledger, "Household
records, November 2026". November income is Rp 12.500.000, spending Rp 10.348.000, savings
Rp 2.152.000 (17,2%). The three savings funds hold Rp 55.800.000 on 30 November 2026. The
household and every figure are fictional; nothing on the site is connected to a real bank,
employer or person.

## License

MIT. See `LICENSE`.
