import { DEFAULT_BUDGETS, DEFAULT_SETTINGS } from './constants';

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

export function getUserStorageKeys(userId) {
  const safeId = userId ? String(userId) : 'anonymous';
  return {
    TRANSACTIONS: `finflow_user_${safeId}_transactions_v1`,
    BUDGETS: `finflow_user_${safeId}_budgets_v1`,
    SETTINGS: `finflow_user_${safeId}_settings_v1`,
    INITIALIZED: `finflow_user_${safeId}_initialized_v1`,
  };
}

export function hasStoredTransactions(userId) {
  if (!userId) return false;
  try {
    const keys = getUserStorageKeys(userId);
    return window.localStorage.getItem(keys.TRANSACTIONS) !== null;
  } catch {
    return false;
  }
}

export function loadTransactions(userId) {
  if (!userId) return [];
  const keys = getUserStorageKeys(userId);
  const data = safeReadJSON(keys.TRANSACTIONS, null);
  return Array.isArray(data) ? data : null;
}

export function saveTransactions(userId, transactions) {
  if (!userId) return false;
  const keys = getUserStorageKeys(userId);
  return safeWriteJSON(keys.TRANSACTIONS, transactions);
}

export function loadBudgets(userId) {
  if (!userId) return DEFAULT_BUDGETS;
  const keys = getUserStorageKeys(userId);
  const data = safeReadJSON(keys.BUDGETS, null);
  if (!data || typeof data !== 'object') return DEFAULT_BUDGETS;
  return {
    overall: Number(data.overall) >= 0 ? Number(data.overall) : DEFAULT_BUDGETS.overall,
    categories: {
      ...DEFAULT_BUDGETS.categories,
      ...(data.categories && typeof data.categories === 'object' ? data.categories : {}),
    },
  };
}

export function saveBudgets(userId, budgets) {
  if (!userId) return false;
  const keys = getUserStorageKeys(userId);
  return safeWriteJSON(keys.BUDGETS, budgets);
}

export function loadSettings(userId, fallbackOverrides = {}) {
  const baseDefaults = {
    ...DEFAULT_SETTINGS,
    ...fallbackOverrides,
  };
  if (!userId) return baseDefaults;
  const keys = getUserStorageKeys(userId);
  const data = safeReadJSON(keys.SETTINGS, null);
  if (!data || typeof data !== 'object') return baseDefaults;
  return {
    ...baseDefaults,
    ...data,
  };
}

export function saveSettings(userId, settings) {
  if (!userId) return false;
  const keys = getUserStorageKeys(userId);
  return safeWriteJSON(keys.SETTINGS, settings);
}

export function markInitialized(userId) {
  if (!userId) return;
  const keys = getUserStorageKeys(userId);
  safeWriteJSON(keys.INITIALIZED, true);
}

export function isInitialized(userId) {
  if (!userId) return false;
  const keys = getUserStorageKeys(userId);
  return safeReadJSON(keys.INITIALIZED, false) === true;
}

export function clearUserStorage(userId) {
  if (!userId) return;
  try {
    const keys = getUserStorageKeys(userId);
    Object.values(keys).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear user localStorage:', error);
  }
}
