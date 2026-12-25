import { CURRENCIES } from './constants';

export function formatCurrency(amount, currencyCode = 'INR', options = {}) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const { compact = false, showSign = false } = options;

  const absValue = Math.abs(safeAmount);
  const formatter = new Intl.NumberFormat(currency.locale, {
    style: 'currency',
    currency: currency.code,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : absValue % 1 === 0 ? 0 : 2,
    minimumFractionDigits: compact ? 0 : absValue % 1 === 0 ? 0 : 2,
  });

  const formatted = formatter.format(absValue);

  if (safeAmount < 0) {
    return `-${formatted}`;
  }
  if (showSign && safeAmount > 0) {
    return `+${formatted}`;
  }
  return formatted;
}

export function getCurrencySymbol(currencyCode = 'INR') {
  return (CURRENCIES[currencyCode] || CURRENCIES.INR).symbol;
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const parts = String(dateString).split('-');
  if (parts.length !== 3) return dateString;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getCurrentMonthYearLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function getMonthKey(dateString) {
  if (!dateString || typeof dateString !== 'string') return '';
  return dateString.slice(0, 7);
}

export function getCurrentMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthKeyLabel(monthKey, short = false) {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return monthKey;
  return date.toLocaleDateString('en-US', {
    month: short ? 'short' : 'long',
    year: short ? '2-digit' : 'numeric',
  });
}

export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
