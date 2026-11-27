// The Hartono household's own ledger for November 2026. Every figure on the site comes from
// these constants: income, the monthly budget, the Jan-Nov history, the transaction book,
// the December bills and the three savings goals. Amounts are whole Indonesian rupiah.

export const household = {
  name: 'Hartono Household Budget',
  shortName: 'Hartono Budget',
  tagline: 'One rented house, two salaries, two schoolchildren, and a plan that adds up.',
  location: 'Bandung, West Java',
  members: 'A father, a mother and two school-age children',
  month: 'November',
  year: 2026,
  asOf: 'November 2026',
  about:
    'The Hartono household is a fictional family of four keeping a real household budget. Every figure on this site comes from their own ledger for November 2026: Household records, November 2026. No bank, employer or other organisation is connected to it.',
};

// Household records, November 2026.
export const income = {
  label: 'Monthly income',
  month: 'November 2026',
  note: 'Household records, November 2026. Three sources, all paid into the family account.',
  sources: [
    { key: 'father', label: "Father's salary", amount: 7500000, detail: 'Paid on the first working day' },
    { key: 'mother', label: "Mother's salary", amount: 4200000, detail: 'Paid on the 1st' },
    { key: 'side', label: 'Side income (weekend catering)', amount: 800000, detail: 'One catering order paid on 15 Nov' },
  ],
  total: 12500000,
};

// Household records, November 2026. Planned amounts sum to Rp 12.500.000; actual amounts
// including the savings transfer sum to Rp 12.148.000 (Rp 10.348.000 is spending).
export const budget = {
  month: 'November 2026',
  note: 'Household records, November 2026. Planned and actual amounts for the month, updated after every shopping trip.',
  categories: [
    { key: 'housing', name: 'Housing (rent)', planned: 2500000, actual: 2500000, note: 'Rent paid in full on 2 Nov' },
    { key: 'food', name: 'Food & groceries', planned: 3200000, actual: 3045000, note: 'Market and supermarket shops' },
    { key: 'transport', name: 'Transport', planned: 1100000, actual: 1062000, note: 'Fuel, ride-hailing and the school run' },
    { key: 'utilities', name: 'Utilities', planned: 850000, actual: 812000, note: 'Electricity, internet and water' },
    { key: 'school', name: 'School & kids', planned: 1400000, actual: 1385000, note: 'Fees and the children’s books' },
    { key: 'health', name: 'Health', planned: 450000, actual: 428000, note: 'Vitamins and one doctor visit' },
    { key: 'entertainment', name: 'Entertainment', planned: 600000, actual: 552000, note: 'One family cinema night' },
    { key: 'savings', name: 'Savings transfer', planned: 1800000, actual: 1800000, note: 'Moved to the savings funds on 28 Nov' },
    { key: 'misc', name: 'Miscellaneous', planned: 600000, actual: 564000, note: 'Small household repairs and sundries' },
  ],
  totals: {
    planned: 12500000,
    actualSpending: 10348000,
    actualIncludingSavings: 12148000,
    saved: 2152000,
    savingsRate: 17.2,
    remaining: 352000,
  },
};

// Household records, November 2026. Saved = income - spending, savings excluded from spending.
export const history = {
  note: 'Household records, January to November 2026. June income includes a Rp 800.000 holiday bonus.',
  months: [
    { key: '2026-01', label: 'Jan', income: 12100000, spending: 9620000, saved: 2480000 },
    { key: '2026-02', label: 'Feb', income: 12100000, spending: 9850000, saved: 2250000 },
    { key: '2026-03', label: 'Mar', income: 12500000, spending: 10180000, saved: 2320000 },
    { key: '2026-04', label: 'Apr', income: 12500000, spending: 10250000, saved: 2250000 },
    { key: '2026-05', label: 'May', income: 12500000, spending: 10070000, saved: 2430000 },
    { key: '2026-06', label: 'Jun', income: 13300000, spending: 10840000, saved: 2460000 },
    { key: '2026-07', label: 'Jul', income: 12500000, spending: 10410000, saved: 2090000 },
    { key: '2026-08', label: 'Aug', income: 12500000, spending: 10130000, saved: 2370000 },
    { key: '2026-09', label: 'Sep', income: 12500000, spending: 10220000, saved: 2280000 },
    { key: '2026-10', label: 'Oct', income: 12500000, spending: 10310000, saved: 2190000 },
    { key: '2026-11', label: 'Nov', income: 12500000, spending: 10348000, saved: 2152000 },
  ],
};

// Household records, November 2026. The transaction book keeps the month's recent rows; the
// budget total also includes earlier November spending recorded in the same ledger.
export const transactions = {
  note: 'Household records, November 2026. Positive amounts are income; the table lists the ledger’s recent rows.',
  listedTotal: 7597000,
  items: [
    { id: 't01', date: '2026-11-01', day: '01 Nov', description: "Father's salary", category: 'Income', amount: 7500000, kind: 'income' },
    { id: 't02', date: '2026-11-01', day: '01 Nov', description: "Mother's salary", category: 'Income', amount: 4200000, kind: 'income' },
    { id: 't03', date: '2026-11-02', day: '02 Nov', description: 'Monthly rent', category: 'Housing', amount: 2500000, kind: 'spending' },
    { id: 't04', date: '2026-11-03', day: '03 Nov', description: 'Morning market groceries', category: 'Food & groceries', amount: 385000, kind: 'spending' },
    { id: 't05', date: '2026-11-04', day: '04 Nov', description: 'Electricity token', category: 'Utilities', amount: 320000, kind: 'spending' },
    { id: 't06', date: '2026-11-05', day: '05 Nov', description: 'School fees (both children)', category: 'School & kids', amount: 750000, kind: 'spending' },
    { id: 't07', date: '2026-11-07', day: '07 Nov', description: 'Fuel station', category: 'Transport', amount: 250000, kind: 'spending' },
    { id: 't08', date: '2026-11-08', day: '08 Nov', description: 'Supermarket weekly shop', category: 'Food & groceries', amount: 612000, kind: 'spending' },
    { id: 't09', date: '2026-11-10', day: '10 Nov', description: 'Internet bill', category: 'Utilities', amount: 299000, kind: 'spending' },
    { id: 't10', date: '2026-11-12', day: '12 Nov', description: "Pharmacy — children's vitamins", category: 'Health', amount: 186000, kind: 'spending' },
    { id: 't11', date: '2026-11-14', day: '14 Nov', description: 'Ride-hailing (school run week)', category: 'Transport', amount: 145000, kind: 'spending' },
    { id: 't12', date: '2026-11-15', day: '15 Nov', description: 'Weekend catering payment', category: 'Income', amount: 800000, kind: 'income' },
    { id: 't13', date: '2026-11-16', day: '16 Nov', description: 'Cinema — family movie night', category: 'Entertainment', amount: 210000, kind: 'spending' },
    { id: 't14', date: '2026-11-18', day: '18 Nov', description: 'Water bill', category: 'Utilities', amount: 193000, kind: 'spending' },
    { id: 't15', date: '2026-11-20', day: '20 Nov', description: 'Supermarket weekly shop', category: 'Food & groceries', amount: 588000, kind: 'spending' },
    { id: 't16', date: '2026-11-22', day: '22 Nov', description: "Children's books", category: 'School & kids', amount: 240000, kind: 'spending' },
    { id: 't17', date: '2026-11-24', day: '24 Nov', description: 'Fuel station', category: 'Transport', amount: 275000, kind: 'spending' },
    { id: 't18', date: '2026-11-25', day: '25 Nov', description: 'Morning market groceries', category: 'Food & groceries', amount: 402000, kind: 'spending' },
    { id: 't19', date: '2026-11-26', day: '26 Nov', description: 'Doctor visit — mother', category: 'Health', amount: 242000, kind: 'spending' },
  ],
};

// Household records, November and December 2026.
export const bills = {
  note: 'Household records, December 2026. Six bills are expected; the health insurance premium was paid early.',
  december: [
    { id: 'b01', name: 'Rent', category: 'Housing', amount: 2500000, due: '02 Dec 2026', dueKey: '2026-12-02', status: 'unpaid' },
    { id: 'b02', name: 'Electricity token', category: 'Utilities', amount: 320000, due: '04 Dec 2026', dueKey: '2026-12-04', status: 'unpaid' },
    { id: 'b03', name: 'School fees', category: 'School & kids', amount: 750000, due: '05 Dec 2026', dueKey: '2026-12-05', status: 'unpaid' },
    { id: 'b04', name: 'Internet', category: 'Utilities', amount: 299000, due: '10 Dec 2026', dueKey: '2026-12-10', status: 'unpaid' },
    { id: 'b05', name: 'Health insurance', category: 'Health', amount: 450000, due: '15 Dec 2026', dueKey: '2026-12-15', status: 'paid' },
    { id: 'b06', name: 'Water', category: 'Utilities', amount: 193000, due: '18 Dec 2026', dueKey: '2026-12-18', status: 'unpaid' },
  ],
  november: [
    { id: 'n01', name: 'Rent', amount: 2500000, due: '02 Nov 2026' },
    { id: 'n02', name: 'Electricity token', amount: 320000, due: '04 Nov 2026' },
    { id: 'n03', name: 'School fees', amount: 750000, due: '05 Nov 2026' },
    { id: 'n04', name: 'Internet', amount: 299000, due: '10 Nov 2026' },
    { id: 'n05', name: 'Water', amount: 193000, due: '18 Nov 2026' },
  ],
  decemberTotal: 4512000,
  decemberPaid: 450000,
};

// Household records, November 2026. Values are the fund balances on 30 November 2026.
export const goals = {
  note: 'Household records, 30 November 2026. Balances across the three savings funds.',
  items: [
    {
      key: 'emergency',
      name: 'Emergency fund',
      current: 38400000,
      target: 62000000,
      color: '#1f6b4a',
      detail: 'Six months of household spending, kept for illness or a lost job.',
    },
    {
      key: 'education',
      name: 'Education fund',
      current: 12600000,
      target: 20000000,
      color: '#c9831a',
      detail: 'School fees and books for both children through 2027.',
    },
    {
      key: 'holiday',
      name: 'Holiday fund',
      current: 4800000,
      target: 6000000,
      color: '#5c7f8c',
      detail: 'A family trip at the end of the school year.',
    },
  ],
  total: 55800000,
  openingBalance: 30528000,
  savedThisYear: 25272000,
  previous: { emergency: 37200000, education: 11648000, holiday: 4800000 },
};
