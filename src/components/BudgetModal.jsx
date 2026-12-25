import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/constants';
import { getCurrencySymbol } from '../utils/formatCurrency';

export default function BudgetModal({ isOpen, budgets, currency = 'INR', onClose, onSave }) {
  const [overall, setOverall] = useState('0');
  const [categories, setCategories] = useState({});
  const [error, setError] = useState('');
  const symbol = getCurrencySymbol(currency);

  useEffect(() => {
    if (isOpen && budgets) {
      setOverall(String(budgets.overall ?? 0));
      const initialCats = {};
      EXPENSE_CATEGORIES.forEach((cat) => {
        initialCats[cat] = String(budgets.categories?.[cat] ?? 0);
      });
      setCategories(initialCats);
      setError('');
    }
  }, [isOpen, budgets]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleCategoryChange(cat, val) {
    setCategories((prev) => ({ ...prev, [cat]: val }));
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const overallNum = Number(overall);
    if (!Number.isFinite(overallNum) || overallNum < 0) {
      setError('Overall monthly budget must be zero or a positive number.');
      return;
    }

    const parsedCats = {};
    for (const cat of EXPENSE_CATEGORIES) {
      const val = Number(categories[cat]);
      if (!Number.isFinite(val) || val < 0) {
        setError(`Budget for ${cat} must be zero or a positive number.`);
        return;
      }
      parsedCats[cat] = val;
    }

    onSave({
      overall: overallNum,
      categories: parsedCats,
    });
    onClose();
  }

  const categorySum = EXPENSE_CATEGORIES.reduce(
    (sum, cat) => sum + (Number(categories[cat]) > 0 ? Number(categories[cat]) : 0),
    0
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-lg">
        <div className="modal-header">
          <div>
            <h2 id="budget-modal-title" className="modal-title">
              Manage Monthly Budgets
            </h2>
            <p className="modal-subtitle">
              Warnings trigger automatically at 80% usage and when spending exceeds 100%.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onClose}
            aria-label="Close budget modal"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label htmlFor="budget-overall" className="form-label">
                Overall Monthly Expense Budget ({currency})
              </label>
              <div className="input-wrapper">
                <span className="input-prefix">{symbol}</span>
                <input
                  id="budget-overall"
                  type="number"
                  min="0"
                  step="100"
                  className="form-input with-prefix tabular-nums"
                  value={overall}
                  onChange={(e) => {
                    setOverall(e.target.value);
                    setError('');
                  }}
                />
              </div>
              <span className="form-hint tabular-nums">
                Sum of category budgets: {symbol}
                {categorySum.toLocaleString()}
              </span>
            </div>

            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-muted)',
                marginBottom: 12,
              }}
            >
              Individual Category Budgets
            </div>

            <div className="form-grid">
              {EXPENSE_CATEGORIES.map((cat) => (
                <div key={cat} className="form-group">
                  <label
                    htmlFor={`budget-${cat}`}
                    className="form-label"
                    style={{ display: 'flex', alignItems: 'center', gap: 7 }}
                  >
                    <span
                      className="color-dot"
                      style={{ backgroundColor: CATEGORY_COLORS[cat] || '#64748b' }}
                    />
                    {cat}
                  </label>
                  <div className="input-wrapper">
                    <span className="input-prefix">{symbol}</span>
                    <input
                      id={`budget-${cat}`}
                      type="number"
                      min="0"
                      step="100"
                      className="form-input with-prefix tabular-nums"
                      value={categories[cat] ?? ''}
                      onChange={(e) => handleCategoryChange(cat, e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <p className="form-error" style={{ marginTop: 14 }}>
                {error}
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Budgets
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
