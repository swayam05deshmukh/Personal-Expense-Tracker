import { AlertTriangle, CheckCircle2, Settings2 } from 'lucide-react';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/constants';
import { calculateBudgetStatus } from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';

export default function BudgetCard({
  budgets,
  monthlyExpenses = 0,
  categorySpending = {},
  currency = 'INR',
  monthLabel = 'This Month',
  onManageBudgets,
}) {
  const overallStatus = calculateBudgetStatus(monthlyExpenses, budgets?.overall || 0);
  const clampedOverallPct = Math.min(overallStatus.percentage, 100);

  // Show categories that have either a budget > 0 or spending > 0, prioritizing warnings/high usage
  const categoryItems = EXPENSE_CATEGORIES.map((category) => {
    const spent = Number(categorySpending[category]) || 0;
    const limit = Number(budgets?.categories?.[category]) || 0;
    const info = calculateBudgetStatus(spent, limit);
    return { category, ...info };
  })
    .filter((item) => item.limit > 0 || item.spent > 0)
    .sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      return b.spent - a.spent;
    });

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Monthly Budget</h2>
          <p className="card-subtitle">{monthLabel} spending limits</p>
        </div>
        {onManageBudgets && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onManageBudgets}
          >
            <Settings2 size={14} />
            <span>Manage</span>
          </button>
        )}
      </div>

      {/* Overall Monthly Budget */}
      <div className="budget-overall-box">
        <div className="budget-overall-top">
          <div>
            <span className="budget-spent-text tabular-nums">
              {formatCurrency(overallStatus.spent, currency)}
            </span>{' '}
            <span className="budget-limit-text tabular-nums">
              of {formatCurrency(overallStatus.limit, currency)}
            </span>
          </div>

          {overallStatus.status === 'exceeded' && (
            <span className="status-badge exceeded">
              <AlertTriangle size={11} />
              Exceeded ({overallStatus.percentage}%)
            </span>
          )}
          {overallStatus.status === 'warning' && (
            <span className="status-badge warning">
              <AlertTriangle size={11} />
              Near Limit ({overallStatus.percentage}%)
            </span>
          )}
          {overallStatus.status === 'safe' && (
            <span className="status-badge safe">
              <CheckCircle2 size={11} />
              On Track ({overallStatus.percentage}%)
            </span>
          )}
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={clampedOverallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall monthly budget utilization"
        >
          <div
            className={`progress-fill ${overallStatus.status === 'none' ? 'safe' : overallStatus.status}`}
            style={{ width: `${overallStatus.limit > 0 ? clampedOverallPct : 0}%` }}
          />
        </div>

        <div className="budget-overall-footer">
          <span className="tabular-nums">
            {overallStatus.limit === 0
              ? 'No overall budget set yet'
              : overallStatus.remaining >= 0
              ? `${formatCurrency(overallStatus.remaining, currency)} remaining`
              : `${formatCurrency(Math.abs(overallStatus.remaining), currency)} over budget`}
          </span>
          <span className="tabular-nums" style={{ fontWeight: 700 }}>
            {overallStatus.limit > 0 ? `${overallStatus.percentage}% used` : '—'}
          </span>
        </div>
      </div>

      {/* Category Budgets */}
      {categoryItems.length > 0 ? (
        <div className="budget-category-list">
          {categoryItems.map((item) => {
            const pct = item.limit > 0 ? Math.min(item.percentage, 100) : item.spent > 0 ? 100 : 0;
            const fillStatus =
              item.status === 'exceeded'
                ? 'exceeded'
                : item.status === 'warning'
                ? 'warning'
                : 'safe';
            return (
              <div key={item.category} className="budget-cat-item">
                <div className="budget-cat-row">
                  <span className="budget-cat-name">
                    <span
                      className="color-dot"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#64748b' }}
                    />
                    {item.category}
                    {item.status === 'exceeded' && (
                      <span className="status-badge exceeded">Over</span>
                    )}
                    {item.status === 'warning' && (
                      <span className="status-badge warning">80%+</span>
                    )}
                  </span>
                  <span className="budget-cat-amounts tabular-nums">
                    <strong>{formatCurrency(item.spent, currency)}</strong>
                    {item.limit > 0 ? ` / ${formatCurrency(item.limit, currency)}` : ' (no limit)'}
                  </span>
                </div>
                <div className="progress-track sm">
                  <div
                    className={`progress-fill ${fillStatus}`}
                    style={{
                      width: `${pct}%`,
                      ...(fillStatus === 'safe'
                        ? { background: CATEGORY_COLORS[item.category] || 'var(--primary)' }
                        : {}),
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
          Click Manage to set category budgets for {monthLabel}.
        </p>
      )}
    </div>
  );
}
