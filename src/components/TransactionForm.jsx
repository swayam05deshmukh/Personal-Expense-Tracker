import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/constants';
import { getCurrencySymbol, toISODate } from '../utils/formatCurrency';
import { useExpense } from '../context/ExpenseContext';

function buildInitialState(transaction) {
  if (transaction) {
    return {
      title: transaction.title || '',
      amount: String(transaction.amount ?? ''),
      type: transaction.type === 'income' ? 'income' : 'expense',
      category: transaction.category || (transaction.type === 'income' ? 'Salary' : 'Food'),
      date: transaction.date || toISODate(new Date()),
      paymentMethod: transaction.paymentMethod || 'UPI',
    };
  }
  return {
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: toISODate(new Date()),
    paymentMethod: 'UPI',
  };
}

export default function TransactionForm({ isOpen, transaction, onClose, onSubmit }) {
  const { settings } = useExpense();
  const [form, setForm] = useState(() => buildInitialState(transaction));
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(transaction);
  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const symbol = getCurrencySymbol(settings.currency);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(transaction));
      setErrors({});
    }
  }, [isOpen, transaction]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleTypeChange(nextType) {
    const validCategories = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: validCategories.includes(prev.category) ? prev.category : validCategories[0],
    }));
    setErrors((prev) => ({ ...prev, category: undefined }));
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate() {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();
    const numericAmount = Number(form.amount);

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a transaction title or description.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (trimmedTitle.length > 80) {
      nextErrors.title = 'Title must be 80 characters or fewer.';
    }

    if (form.amount === '' || form.amount === null) {
      nextErrors.amount = 'Please enter an amount.';
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than zero.';
    } else if (numericAmount > 99999999) {
      nextErrors.amount = 'Amount is too large.';
    }

    if (!form.category || !categories.includes(form.category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    if (!form.date) {
      nextErrors.date = 'Please select a transaction date.';
    } else {
      const parsed = new Date(`${form.date}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) {
        nextErrors.date = 'Please provide a valid date.';
      }
    }

    if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
      nextErrors.paymentMethod = 'Please choose a payment method.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
    });
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="tx-modal-title" className="modal-title">
              {isEditing ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the details below and save your changes.'
                : 'Record a new income or expense entry.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onClose}
            aria-label="Close transaction modal"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group full-width">
                <span className="form-label">Transaction Type</span>
                <div className="segmented-control" role="group" aria-label="Transaction type">
                  <button
                    type="button"
                    className={`segment-btn ${form.type === 'expense' ? 'active-expense' : ''}`}
                    onClick={() => handleTypeChange('expense')}
                  >
                    <ArrowUpRight size={16} />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    className={`segment-btn ${form.type === 'income' ? 'active-income' : ''}`}
                    onClick={() => handleTypeChange('income')}
                  >
                    <ArrowDownLeft size={16} />
                    <span>Income</span>
                  </button>
                </div>
              </div>

              <div className="form-group full-width">
                <label htmlFor="tx-title" className="form-label">
                  Title / Description
                </label>
                <input
                  id="tx-title"
                  type="text"
                  className={`form-input ${errors.title ? 'has-error' : ''}`}
                  placeholder={form.type === 'income' ? 'e.g., Monthly Salary, Freelance Invoice' : 'e.g., Groceries, Electricity Bill'}
                  value={form.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  maxLength={80}
                  autoFocus
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="tx-amount" className="form-label">
                  Amount ({settings.currency})
                </label>
                <div className="input-wrapper">
                  <span className="input-prefix">{symbol}</span>
                  <input
                    id="tx-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    className={`form-input with-prefix tabular-nums ${errors.amount ? 'has-error' : ''}`}
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) => handleChange('amount', e.target.value)}
                  />
                </div>
                {errors.amount && <span className="form-error">{errors.amount}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="tx-date" className="form-label">
                  Transaction Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className={`form-input ${errors.date ? 'has-error' : ''}`}
                  value={form.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="tx-category" className="form-label">
                  Category
                </label>
                <select
                  id="tx-category"
                  className={`form-select ${errors.category ? 'has-error' : ''}`}
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && <span className="form-error">{errors.category}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="tx-payment" className="form-label">
                  Payment Method
                </label>
                <select
                  id="tx-payment"
                  className={`form-select ${errors.paymentMethod ? 'has-error' : ''}`}
                  value={form.paymentMethod}
                  onChange={(e) => handleChange('paymentMethod', e.target.value)}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
                {errors.paymentMethod && <span className="form-error">{errors.paymentMethod}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
