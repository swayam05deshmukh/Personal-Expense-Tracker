import { STORAGE_KEYS, DEFAULT_BUDGETS, DEFAULT_SETTINGS } from './constants';

function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read localStorage key "${key}":`, error);
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to write localStorage key "${key}":`, error);
    return false;
  }
}

export function hasStoredTransactions() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) !== null;
  } catch {
    return false;
  }
}

export function loadTransactions() {
  const data = safeReadJSON(STORAGE_KEYS.TRANSACTIONS, null);
  return Array.isArray(data) ? data : null;
}

export function saveTransactions(transactions) {
  return safeWriteJSON(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function loadBudgets() {
  const data = safeReadJSON(STORAGE_KEYS.BUDGETS, null);
  if (!data || typeof data !== 'object') return DEFAULT_BUDGETS;
  return {
    overall: Number(data.overall) >= 0 ? Number(data.overall) : DEFAULT_BUDGETS.overall,
    categories: {
      ...DEFAULT_BUDGETS.categories,
      ...(data.categories && typeof data.categories === 'object' ? data.categories : {}),
    },
  };
}

export function saveBudgets(budgets) {
  return safeWriteJSON(STORAGE_KEYS.BUDGETS, budgets);
}

export function loadSettings() {
  const data = safeReadJSON(STORAGE_KEYS.SETTINGS, null);
  if (!data || typeof data !== 'object') return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...data,
  };
}

export function saveSettings(settings) {
  return safeWriteJSON(STORAGE_KEYS.SETTINGS, settings);
}

export function markInitialized() {
  safeWriteJSON(STORAGE_KEYS.INITIALIZED, true);
}

export function isInitialized() {
  return safeReadJSON(STORAGE_KEYS.INITIALIZED, false) === true;
}

export function clearAllStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
}
