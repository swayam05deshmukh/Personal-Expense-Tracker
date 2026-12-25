import { CATEGORY_COLORS } from './constants';
import { formatMonthKeyLabel, getCurrentMonthKey, getMonthKey } from './formatCurrency';

export function calculateTotals(transactions = []) {
  return transactions.reduce(
    (acc, tx) => {
      const amount = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        acc.totalIncome += amount;
      } else if (tx.type === 'expense') {
        acc.totalExpenses += amount;
      }
      acc.balance = acc.totalIncome - acc.totalExpenses;
      return acc;
    },
    { totalIncome: 0, totalExpenses: 0, balance: 0 }
  );
}

export function getMonthTransactions(transactions = [], monthKey = getCurrentMonthKey()) {
  return transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
}

export function calculateMonthlySummary(transactions = [], monthKey = getCurrentMonthKey()) {
  const monthTx = getMonthTransactions(transactions, monthKey);
  const { totalIncome, totalExpenses } = calculateTotals(monthTx);
  const savings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0;

  return {
    income: totalIncome,
    expenses: totalExpenses,
    savings,
    savingsRate,
    count: monthTx.length,
  };
}

export function calculateCategoryBreakdown(transactions = [], type = 'expense') {
  const map = new Map();
  let total = 0;

  transactions.forEach((tx) => {
    if (tx.type !== type) return;
    const amount = Number(tx.amount) || 0;
    total += amount;
    map.set(tx.category, (map.get(tx.category) || 0) + amount);
  });

  return Array.from(map.entries())
    .map(([category, value]) => ({
      name: category,
      value: Math.round(value * 100) / 100,
      percentage: total > 0 ? Math.round((value / total) * 1000) / 10 : 0,
      color: CATEGORY_COLORS[category] || '#64748b',
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculateMonthlySeries(transactions = [], monthsLimit = 6) {
  const monthMap = new Map();

  transactions.forEach((tx) => {
    const key = getMonthKey(tx.date);
    if (!key) return;
    if (!monthMap.has(key)) {
      monthMap.set(key, { monthKey: key, income: 0, expense: 0, savings: 0 });
    }
    const bucket = monthMap.get(key);
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      bucket.income += amount;
    } else {
      bucket.expense += amount;
    }
    bucket.savings = bucket.income - bucket.expense;
  });

  const sorted = Array.from(monthMap.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );

  const sliced = monthsLimit > 0 ? sorted.slice(-monthsLimit) : sorted;

  return sliced.map((item) => ({
    ...item,
    income: Math.round(item.income * 100) / 100,
    expense: Math.round(item.expense * 100) / 100,
    savings: Math.round(item.savings * 100) / 100,
    label: formatMonthKeyLabel(item.monthKey, true),
    fullLabel: formatMonthKeyLabel(item.monthKey, false),
  }));
}

export function getAvailableMonths(transactions = []) {
  const keys = new Set();
  transactions.forEach((tx) => {
    const key = getMonthKey(tx.date);
    if (key) keys.add(key);
  });
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

export function calculateBudgetStatus(spent, limit) {
  const safeSpent = Math.max(0, Number(spent) || 0);
  const safeLimit = Math.max(0, Number(limit) || 0);

  if (safeLimit === 0) {
    return {
      spent: safeSpent,
      limit: 0,
      remaining: -safeSpent,
      percentage: 0,
      status: safeSpent > 0 ? 'exceeded' : 'none',
    };
  }

  const percentage = Math.round((safeSpent / safeLimit) * 100);
  const remaining = safeLimit - safeSpent;
  let status = 'safe';
  if (percentage > 100) {
    status = 'exceeded';
  } else if (percentage >= 80) {
    status = 'warning';
  }

  return {
    spent: safeSpent,
    limit: safeLimit,
    remaining,
    percentage,
    status,
  };
}

export function calculateAverageMonthlyExpenses(transactions = []) {
  const series = calculateMonthlySeries(transactions, 0);
  if (series.length === 0) return 0;
  const total = series.reduce((sum, item) => sum + item.expense, 0);
  return Math.round((total / series.length) * 100) / 100;
}

export function filterTransactions(transactions = [], filters = {}) {
  const {
    search = '',
    type = 'all',
    category = 'all',
    dateFrom = '',
    dateTo = '',
    sortBy = 'newest',
  } = filters;

  const query = search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (query && !tx.title.toLowerCase().includes(query)) {
      return false;
    }
    if (type !== 'all' && tx.type !== type) {
      return false;
    }
    if (category !== 'all' && tx.category !== category) {
      return false;
    }
    if (dateFrom && tx.date < dateFrom) {
      return false;
    }
    if (dateTo && tx.date > dateTo) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (sortBy === 'oldest') {
      const dateCmp = a.date.localeCompare(b.date);
      return dateCmp !== 0 ? dateCmp : a.id.localeCompare(b.id);
    }
    if (sortBy === 'amount_high') {
      return Number(b.amount) - Number(a.amount);
    }
    if (sortBy === 'amount_low') {
      return Number(a.amount) - Number(b.amount);
    }
    // newest default
    const dateCmp = b.date.localeCompare(a.date);
    return dateCmp !== 0 ? dateCmp : b.id.localeCompare(a.id);
  });
}

export function generateTransactionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `tx-${crypto.randomUUID()}`;
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
