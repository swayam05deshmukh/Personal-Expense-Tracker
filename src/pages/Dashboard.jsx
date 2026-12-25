import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/constants';
import {
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateMonthlySummary,
  calculateTotals,
  getMonthTransactions,
} from '../utils/calculations';
import {
  formatCurrency,
  formatDate,
  getCurrentMonthKey,
  getCurrentMonthYearLabel,
} from '../utils/formatCurrency';
import Header from '../components/Header';
import SummaryCard from '../components/SummaryCard';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import ExpenseChart from '../components/ExpenseChart';
import BudgetCard from '../components/BudgetCard';
import BudgetModal from '../components/BudgetModal';
import TransactionForm from '../components/TransactionForm';
import EmptyState from '../components/EmptyState';

export default function Dashboard({ onMenuClick }) {
  const {
    transactions,
    budgets,
    settings,
    addTransaction,
    updateBudgets,
    loadDemoData,
  } = useExpense();

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  const currentMonthKey = getCurrentMonthKey();
  const currentMonthLabel = getCurrentMonthYearLabel();
  const currency = settings.currency;

  const overallTotals = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );

  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions, currentMonthKey),
    [transactions, currentMonthKey]
  );

  const monthlyTransactions = useMemo(
    () => getMonthTransactions(transactions, currentMonthKey),
    [transactions, currentMonthKey]
  );

  const monthlyExpenseBreakdown = useMemo(
    () => calculateCategoryBreakdown(monthlyTransactions, 'expense'),
    [monthlyTransactions]
  );

  const monthlySeries = useMemo(
    () => calculateMonthlySeries(transactions, 6),
    [transactions]
  );

  const categorySpendingMap = useMemo(() => {
    const map = {};
    monthlyTransactions.forEach((tx) => {
      if (tx.type === 'expense') {
        map[tx.category] = (map[tx.category] || 0) + (Number(tx.amount) || 0);
      }
    });
    return map;
  }, [monthlyTransactions]);

  const budgetAlerts = useMemo(() => {
    const exceeded = [];
    const warning = [];

    const overallStatus = calculateBudgetStatus(
      monthlySummary.expenses,
      budgets.overall
    );
    if (budgets.overall > 0) {
      if (overallStatus.status === 'exceeded') {
        exceeded.push(`Overall (${overallStatus.percentage}%)`);
      } else if (overallStatus.status === 'warning') {
        warning.push(`Overall (${overallStatus.percentage}%)`);
      }
    }

    EXPENSE_CATEGORIES.forEach((cat) => {
      const limit = Number(budgets.categories?.[cat]) || 0;
      if (limit <= 0) return;
      const spent = Number(categorySpendingMap[cat]) || 0;
      const info = calculateBudgetStatus(spent, limit);
      if (info.status === 'exceeded') {
        exceeded.push(`${cat} (${info.percentage}%)`);
      } else if (info.status === 'warning') {
        warning.push(`${cat} (${info.percentage}%)`);
      }
    });

    return { exceeded, warning };
  }, [budgets, categorySpendingMap, monthlySummary.expenses]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.id.localeCompare(a.id);
      })
      .slice(0, 6);
  }, [transactions]);

  const firstName = (settings.userName || 'there').trim().split(/\s+/)[0];

  return (
    <>
      <Header
        title={`Welcome back, ${firstName}`}
        subtitle={`Here's your financial overview for ${currentMonthLabel}.`}
        onMenuClick={onMenuClick}
        onAddClick={() => setIsTxModalOpen(true)}
      />

      <main className="page-content">
        {/* Budget Warning / Exceeded Alerts */}
        {budgetAlerts.exceeded.length > 0 && (
          <div className="alert-banner danger" role="alert">
            <div className="alert-banner-content">
              <AlertTriangle size={20} className="alert-icon" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Budget Exceeded Alert</strong>
                <span>
                  Spending crossed 100% of your monthly limit in: {budgetAlerts.exceeded.join(', ')}.
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsBudgetModalOpen(true)}
            >
              Adjust Budget
            </button>
          </div>
        )}

        {budgetAlerts.exceeded.length === 0 && budgetAlerts.warning.length > 0 && (
          <div className="alert-banner warning" role="alert">
            <div className="alert-banner-content">
              <AlertTriangle size={20} className="alert-icon" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Budget Warning (80%+ Used)</strong>
                <span>
                  You are approaching your monthly limit in: {budgetAlerts.warning.join(', ')}.
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsBudgetModalOpen(true)}
            >
              Review Budgets
            </button>
          </div>
        )}

        {/* Financial Overview Cards */}
        <section className="summary-grid" aria-label="Financial summary">
          <SummaryCard
            label="Total Balance"
            value={formatCurrency(overallTotals.balance, currency)}
            icon={Wallet}
            variant="primary"
            valueClassName={overallTotals.balance < 0 ? 'expense' : ''}
            chip={{
              text: `${transactions.length} txns`,
              tone: 'neutral',
            }}
            metaText="Net all-time balance"
          />

          <SummaryCard
            label="Total Income"
            value={formatCurrency(overallTotals.totalIncome, currency)}
            icon={TrendingUp}
            variant="income"
            valueClassName="income"
            chip={{
              text: `${formatCurrency(monthlySummary.income, currency)}`,
              tone: 'positive',
            }}
            metaText="this month"
          />

          <SummaryCard
            label="Total Expenses"
            value={formatCurrency(overallTotals.totalExpenses, currency)}
            icon={TrendingDown}
            variant="expense"
            valueClassName="expense"
            chip={{
              text: `${formatCurrency(monthlySummary.expenses, currency)}`,
              tone: 'negative',
            }}
            metaText="this month"
          />

          <SummaryCard
            label="Monthly Savings"
            value={formatCurrency(monthlySummary.savings, currency)}
            icon={PiggyBank}
            variant={monthlySummary.savings >= 0 ? 'income' : 'expense'}
            valueClassName={monthlySummary.savings >= 0 ? 'income' : 'expense'}
            chip={{
              text: `${monthlySummary.savingsRate}% rate`,
              tone: monthlySummary.savings >= 0 ? 'positive' : 'negative',
            }}
            metaText={currentMonthLabel}
          />
        </section>

        {/* Charts Section */}
        <section className="charts-grid-main">
          <IncomeExpenseChart
            data={monthlySeries}
            currency={currency}
            title="Monthly Income vs Expenses"
            subtitle="Comparison across recent active months"
          />

          <ExpenseChart
            data={monthlyExpenseBreakdown}
            currency={currency}
            title="Expense Breakdown"
            subtitle={`${currentMonthLabel} by category`}
            height={230}
          />
        </section>

        {/* Recent Transactions + Monthly Budget */}
        <section className="dashboard-bottom-grid">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Transactions</h2>
                <p className="card-subtitle">Your latest income and expense activity</p>
              </div>
              <Link to="/transactions" className="card-link">
                <span>View all</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <div>
                <EmptyState
                  icon={Receipt}
                  title="No transactions yet"
                  description="Start tracking your finances by adding your first income or expense, or load sample data to explore."
                  actionLabel="Add Transaction"
                  onAction={() => setIsTxModalOpen(true)}
                />
                <div style={{ textAlign: 'center', marginTop: -22, paddingBottom: 16 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={loadDemoData}
                  >
                    Load Sample Demo Data
                  </button>
                </div>
              </div>
            ) : (
              <div className="recent-list">
                {recentTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <div key={tx.id} className="recent-item">
                      <div className="recent-item-left">
                        <div className={`tx-icon-circle ${tx.type}`} aria-hidden="true">
                          {isIncome ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                        </div>
                        <div className="recent-item-info">
                          <div className="recent-item-title">{tx.title}</div>
                          <div className="recent-item-meta">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              <span
                                className="color-dot"
                                style={{
                                  width: 7,
                                  height: 7,
                                  backgroundColor: CATEGORY_COLORS[tx.category] || '#64748b',
                                }}
                              />
                              {tx.category}
                            </span>
                            <span>•</span>
                            <span>{tx.paymentMethod}</span>
                            <span>•</span>
                            <span>{formatDate(tx.date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="recent-item-right">
                        <div className={`tx-amount tabular-nums ${tx.type}`}>
                          {isIncome ? '+' : '-'}
                          {formatCurrency(tx.amount, currency)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <BudgetCard
            budgets={budgets}
            monthlyExpenses={monthlySummary.expenses}
            categorySpending={categorySpendingMap}
            currency={currency}
            monthLabel={currentMonthLabel}
            onManageBudgets={() => setIsBudgetModalOpen(true)}
          />
        </section>
      </main>

      <TransactionForm
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSubmit={addTransaction}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        budgets={budgets}
        currency={currency}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={updateBudgets}
      />
    </>
  );
}
