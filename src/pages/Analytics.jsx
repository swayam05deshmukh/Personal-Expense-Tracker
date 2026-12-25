import { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  PiggyBank,
  TrendingDown,
} from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import {
  calculateAverageMonthlyExpenses,
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateTotals,
  getAvailableMonths,
} from '../utils/calculations';
import {
  formatCurrency,
  formatMonthKeyLabel,
  getCurrentMonthKey,
  getMonthKey,
} from '../utils/formatCurrency';
import Header from '../components/Header';
import SummaryCard from '../components/SummaryCard';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import ExpenseChart from '../components/ExpenseChart';
import SavingsTrendChart from '../components/SavingsTrendChart';
import EmptyState from '../components/EmptyState';

const RANGE_OPTIONS = [
  { key: 'all', label: 'All Time' },
  { key: '6m', label: 'Last 6 Months' },
  { key: '3m', label: 'Last 3 Months' },
  { key: 'this_month', label: 'This Month' },
];

export default function Analytics({ onMenuClick }) {
  const { transactions, settings } = useExpense();
  const [range, setRange] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('');

  const currency = settings.currency;
  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    if (selectedMonth) {
      return transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth);
    }

    if (range === 'this_month') {
      const currentKey = getCurrentMonthKey();
      return transactions.filter((tx) => getMonthKey(tx.date) === currentKey);
    }

    if (range === '3m' || range === '6m') {
      const count = range === '3m' ? 3 : 6;
      const allowedKeys = new Set(availableMonths.slice(0, count));
      return transactions.filter((tx) => allowedKeys.has(getMonthKey(tx.date)));
    }

    return transactions;
  }, [transactions, range, selectedMonth, availableMonths]);

  const totals = useMemo(
    () => calculateTotals(filteredTransactions),
    [filteredTransactions]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(filteredTransactions, 'expense'),
    [filteredTransactions]
  );

  const monthlySeries = useMemo(
    () => calculateMonthlySeries(filteredTransactions, 0),
    [filteredTransactions]
  );

  const avgMonthlyExpense = useMemo(
    () => calculateAverageMonthlyExpenses(filteredTransactions),
    [filteredTransactions]
  );

  const highestCategory = categoryBreakdown[0] || null;
  const savingsRate =
    totals.totalIncome > 0
      ? Math.round((totals.balance / totals.totalIncome) * 100)
      : 0;

  const activePeriodLabel = selectedMonth
    ? formatMonthKeyLabel(selectedMonth, false)
    : RANGE_OPTIONS.find((item) => item.key === range)?.label || 'All Time';

  function handleRangeClick(key) {
    setRange(key);
    setSelectedMonth('');
  }

  function handleMonthChange(value) {
    setSelectedMonth(value);
    if (value) setRange('custom');
    else setRange('all');
  }

  return (
    <>
      <Header
        title="Financial Analytics"
        subtitle="Insights calculated dynamically from your recorded transactions."
        onMenuClick={onMenuClick}
      />

      <main className="page-content">
        {/* Date-Range & Month Filters */}
        <section className="card" style={{ padding: '16px 20px' }}>
          <div className="analytics-toolbar">
            <div className="range-pills" role="group" aria-label="Analytics date range">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`range-pill-btn ${!selectedMonth && range === opt.key ? 'active' : ''}`}
                  onClick={() => handleRangeClick(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="analytics-month-select">
              <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
              <select
                aria-label="Filter analytics by specific month"
                className="form-select"
                style={{ width: 'auto', minWidth: 180, height: 38, fontSize: '0.86rem' }}
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
              >
                <option value="">All Months (by range)</option>
                {availableMonths.map((key) => (
                  <option key={key} value={key}>
                    {formatMonthKeyLabel(key, false)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Key Analytics Cards */}
        <section className="summary-grid" aria-label="Analytics highlights">
          <SummaryCard
            label="Highest Spending Category"
            value={highestCategory ? highestCategory.name : '—'}
            icon={Award}
            variant="warning"
            chip={
              highestCategory
                ? { text: `${highestCategory.percentage}% share`, tone: 'neutral' }
                : undefined
            }
            metaText={
              highestCategory
                ? formatCurrency(highestCategory.value, currency)
                : 'No expenses in period'
            }
          />

          <SummaryCard
            label="Avg Monthly Expenses"
            value={formatCurrency(avgMonthlyExpense, currency)}
            icon={Activity}
            variant="primary"
            metaText={`Across ${monthlySeries.length || 0} active month${
              monthlySeries.length === 1 ? '' : 's'
            }`}
          />

          <SummaryCard
            label="Total Expenses"
            value={formatCurrency(totals.totalExpenses, currency)}
            icon={TrendingDown}
            variant="expense"
            valueClassName="expense"
            metaText={activePeriodLabel}
          />

          <SummaryCard
            label="Savings Overview"
            value={formatCurrency(totals.balance, currency)}
            icon={PiggyBank}
            variant={totals.balance >= 0 ? 'income' : 'expense'}
            valueClassName={totals.balance >= 0 ? 'income' : 'expense'}
            chip={{
              text: `${savingsRate}% saved`,
              tone: totals.balance >= 0 ? 'positive' : 'negative',
            }}
            metaText={`of ${formatCurrency(totals.totalIncome, currency)} income`}
          />
        </section>

        {/* Charts Row 1 */}
        <section className="charts-grid-main">
          <IncomeExpenseChart
            data={monthlySeries}
            currency={currency}
            title="Monthly Income & Expense Comparison"
            subtitle={activePeriodLabel}
          />

          <ExpenseChart
            data={categoryBreakdown}
            currency={currency}
            title="Category-wise Expenses"
            subtitle={activePeriodLabel}
            height={230}
          />
        </section>

        {/* Charts Row 2 */}
        <section className="charts-grid-even">
          <SavingsTrendChart
            data={monthlySeries}
            currency={currency}
            dataKey="expense"
            color="#ef4444"
            gradientId="expenseTrendGrad"
            metricLabel="Expenses"
            title="Monthly Spending Trends"
            subtitle="Total expenses over time"
          />

          <SavingsTrendChart
            data={monthlySeries}
            currency={currency}
            dataKey="savings"
            color="#10b981"
            gradientId="savingsTrendGrad"
            metricLabel="Net Savings"
            title="Savings Trend"
            subtitle="Monthly income minus expenses"
          />
        </section>

        {/* Detailed Ranked Category Breakdown */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Detailed Category Breakdown</h2>
              <p className="card-subtitle">
                Ranked expense categories for {activePeriodLabel}
              </p>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <EmptyState
              title="No expenses for this period"
              description="Try selecting a broader date range or add new expense transactions."
            />
          ) : (
            <div className="category-bars-list">
              {categoryBreakdown.map((item) => (
                <div key={item.name} className="category-bar-item">
                  <div className="category-bar-header">
                    <span className="category-bar-label">
                      <span
                        className="color-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="category-bar-meta tabular-nums">
                      <strong>{formatCurrency(item.value, currency)}</strong>
                      <span>({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="progress-track sm">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(item.percentage, 100)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
