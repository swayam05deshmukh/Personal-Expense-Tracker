import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_BUDGETS, DEFAULT_SETTINGS } from '../utils/constants';
import { createDemoTransactions } from '../utils/demoData';
import { generateTransactionId } from '../utils/calculations';
import {
  hasStoredTransactions,
  loadTransactions,
  saveTransactions,
  loadBudgets,
  saveBudgets,
  loadSettings,
  saveSettings,
  isInitialized,
  markInitialized,
} from '../utils/storage';

const ExpenseContext = createContext(null);

function getInitialTransactions() {
  if (hasStoredTransactions()) {
    const stored = loadTransactions();
    if (stored !== null) return stored;
  }
  if (!isInitialized()) {
    const demo = createDemoTransactions();
    saveTransactions(demo);
    markInitialized();
    return demo;
  }
  return [];
}

export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(getInitialTransactions);
  const [budgets, setBudgets] = useState(loadBudgets);
  const [settings, setSettings] = useState(loadSettings);
  const [toasts, setToasts] = useState([]);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'light');
  }, [settings.theme]);

  // Persist transactions whenever updated
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  // Persist budgets whenever updated
  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  // Persist settings whenever updated
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addTransaction = useCallback(
    (payload) => {
      const newTx = {
        id: generateTransactionId(),
        title: String(payload.title).trim(),
        amount: Math.round(Number(payload.amount) * 100) / 100,
        type: payload.type === 'income' ? 'income' : 'expense',
        category: payload.category,
        date: payload.date,
        paymentMethod: payload.paymentMethod,
      };
      setTransactions((prev) => [newTx, ...prev]);
      showToast(
        `${newTx.type === 'income' ? 'Income' : 'Expense'} transaction added.`,
        'success'
      );
      return newTx;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id, payload) => {
      const updated = {
        id,
        title: String(payload.title).trim(),
        amount: Math.round(Number(payload.amount) * 100) / 100,
        type: payload.type === 'income' ? 'income' : 'expense',
        category: payload.category,
        date: payload.date,
        paymentMethod: payload.paymentMethod,
      };
      setTransactions((prev) => prev.map((tx) => (tx.id === id ? updated : tx)));
      showToast('Transaction updated successfully.', 'success');
      return updated;
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      showToast('Transaction deleted.', 'info');
    },
    [showToast]
  );

  const updateBudgets = useCallback(
    (nextBudgets) => {
      const normalizedCategories = {};
      Object.entries(nextBudgets.categories || {}).forEach(([cat, val]) => {
        normalizedCategories[cat] = Math.max(0, Math.round((Number(val) || 0) * 100) / 100);
      });
      setBudgets({
        overall: Math.max(0, Math.round((Number(nextBudgets.overall) || 0) * 100) / 100),
        categories: normalizedCategories,
      });
      showToast('Monthly budgets saved.', 'success');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (partial, silent = false) => {
      setSettings((prev) => ({
        ...prev,
        ...partial,
      }));
      if (!silent) {
        showToast('Preferences updated.', 'success');
      }
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    markInitialized();
    showToast('All transactions have been cleared.', 'warning');
  }, [showToast]);

  const resetApplicationData = useCallback(() => {
    const demo = createDemoTransactions();
    setTransactions(demo);
    setBudgets(DEFAULT_BUDGETS);
    setSettings(DEFAULT_SETTINGS);
    markInitialized();
    showToast('Application reset to default demo data.', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      transactions,
      budgets,
      settings,
      toasts,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateBudgets,
      updateSettings,
      toggleTheme,
      clearAllTransactions,
      resetApplicationData,
      showToast,
      dismissToast,
    }),
    [
      transactions,
      budgets,
      settings,
      toasts,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateBudgets,
      updateSettings,
      toggleTheme,
      clearAllTransactions,
      resetApplicationData,
      showToast,
      dismissToast,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpense() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpense must be used inside an ExpenseProvider');
  }
  return ctx;
}
