export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelancing',
  'Business',
  'Scholarship',
  'Other',
];

export const ALL_CATEGORIES = [
  ...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]),
];

export const PAYMENT_METHODS = ['UPI', 'Card', 'Bank Transfer', 'Cash'];

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'Indian Rupee (INR ₹)' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'US Dollar (USD $)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-IE', label: 'Euro (EUR €)' },
};

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Shopping: '#ec4899',
  Transportation: '#3b82f6',
  Education: '#8b5cf6',
  Entertainment: '#a855f7',
  Healthcare: '#14b8a6',
  Bills: '#ef4444',
  Salary: '#10b981',
  Freelancing: '#06b6d4',
  Business: '#22c55e',
  Scholarship: '#6366f1',
  Other: '#64748b',
};

export const DEFAULT_SETTINGS = {
  userName: 'Aarav Sharma',
  userEmail: 'aarav.sharma@example.com',
  currency: 'INR',
  theme: 'light',
};

export const DEFAULT_BUDGETS = {
  overall: 45000,
  categories: {
    Food: 8000,
    Shopping: 6000,
    Transportation: 4500,
    Education: 6000,
    Entertainment: 3500,
    Healthcare: 4000,
    Bills: 16000,
    Other: 3000,
  },
};

export const STORAGE_KEYS = {
  TRANSACTIONS: 'finflow_transactions_v1',
  BUDGETS: 'finflow_budgets_v1',
  SETTINGS: 'finflow_settings_v1',
  INITIALIZED: 'finflow_initialized_v1',
};
