import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_BUDGETS, DEFAULT_SETTINGS } from '../utils/constants';
import { createDemoTransactions } from '../utils/demoData';
import { generateTransactionId } from '../utils/calculations';
import { useAuth } from './AuthContext';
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

function getInitialTransactionsForUser(user) {
  if (!user?.id) return [];
  if (hasStoredTransactions(user.id)) {
    const stored = loadTransactions(user.id);
    if (stored !== null) return stored;
  }
  if (!isInitialized(user.id)) {
    // New registered accounts start with a clean, isolated transaction list
    saveTransactions(user.id, []);
    markInitialized(user.id);
    return [];
  }
  return [];
}

function getInitialSettingsForUser(user, globalTheme) {
  if (!user?.id) {
    return {
      ...DEFAULT_SETTINGS,
      theme: globalTheme || 'light',
    };
  }
  return loadSettings(user.id, {
    userName: user.fullName || DEFAULT_SETTINGS.userName,
    userEmail: user.email || '',
    theme: globalTheme || 'light',
  });
}

export function ExpenseProvider({ children }) {
  const { user, globalTheme, setGlobalTheme, updateUserProfile } = useAuth();
  const userId = user?.id || null;

  const [transactions, setTransactions] = useState(() =>
    getInitialTransactionsForUser(user)
  );
  const [budgets, setBudgets] = useState(() =>
    userId ? loadBudgets(userId) : DEFAULT_BUDGETS
  );
  const [settings, setSettings] = useState(() =>
    getInitialSettingsForUser(user, globalTheme)
  );
  const [toasts, setToasts] = useState([]);

  // Sync theme globally & on document root
  useEffect(() => {
    const activeTheme = settings.theme || globalTheme || 'light';
    document.documentElement.setAttribute('data-theme', activeTheme);
    if (userId && activeTheme !== globalTheme) {
      setGlobalTheme(activeTheme);
    }
  }, [settings.theme, globalTheme, setGlobalTheme, userId]);

  // Persist user-scoped transactions whenever updated
  useEffect(() => {
    if (!userId) return;
    saveTransactions(userId, transactions);
  }, [userId, transactions]);

  // Persist user-scoped budgets whenever updated
  useEffect(() => {
    if (!userId) return;
    saveBudgets(userId, budgets);
  }, [userId, budgets]);

  // Persist user-scoped settings whenever updated
  useEffect(() => {
    if (!userId) return;
    saveSettings(userId, settings);
  }, [userId, settings]);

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
      if (partial.userName && userId) {
        updateUserProfile({ fullName: partial.userName });
      }
      if (!silent) {
        showToast('Preferences updated.', 'success');
      }
    },
    [showToast, updateUserProfile, userId]
  );

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    const demo = createDemoTransactions();
    setTransactions(demo);
    if (userId) markInitialized(userId);
    showToast('Sample demo transactions loaded for your account.', 'info');
  }, [showToast, userId]);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    if (userId) markInitialized(userId);
    showToast('All transactions have been cleared.', 'warning');
  }, [showToast, userId]);

  const resetApplicationData = useCallback(() => {
    const demo = createDemoTransactions();
    setTransactions(demo);
    setBudgets(DEFAULT_BUDGETS);
    setSettings({
      ...DEFAULT_SETTINGS,
      userName: user?.fullName || DEFAULT_SETTINGS.userName,
      userEmail: user?.email || '',
      theme: settings.theme || 'light',
    });
    if (userId) markInitialized(userId);
    showToast('Account data reset with default budgets and sample transactions.', 'info');
  }, [showToast, userId, user, settings.theme]);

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
      loadDemoData,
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
      loadDemoData,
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
