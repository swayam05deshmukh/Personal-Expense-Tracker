import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../utils/constants';
import { calculateTotals, filterTransactions } from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';
import Header from '../components/Header';
import TransactionTable from '../components/TransactionTable';
import TransactionForm from '../components/TransactionForm';
import ConfirmationModal from '../components/ConfirmationModal';

export default function Transactions({ onMenuClick }) {
  const {
    transactions,
    settings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useExpense();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [txToDelete, setTxToDelete] = useState(null);

  const currency = settings.currency;

  const categoryOptions = useMemo(() => {
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    return ALL_CATEGORIES;
  }, [typeFilter]);

  const filteredTransactions = useMemo(
    () =>
      filterTransactions(transactions, {
        search,
        type: typeFilter,
        category: categoryFilter,
        dateFrom,
        dateTo,
        sortBy,
      }),
    [transactions, search, typeFilter, categoryFilter, dateFrom, dateTo, sortBy]
  );

  const filteredTotals = useMemo(
    () => calculateTotals(filteredTransactions),
    [filteredTransactions]
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '' ||
    sortBy !== 'newest';

  function handleTypeFilterChange(value) {
    setTypeFilter(value);
    if (value === 'income' && !INCOME_CATEGORIES.includes(categoryFilter)) {
      setCategoryFilter('all');
    } else if (value === 'expense' && !EXPENSE_CATEGORIES.includes(categoryFilter)) {
      setCategoryFilter('all');
    }
  }

  function handleResetFilters() {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
  }

  function handleOpenAdd() {
    setEditingTx(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(tx) {
    setEditingTx(tx);
    setIsFormOpen(true);
  }

  function handleFormSubmit(payload) {
    if (editingTx) {
      updateTransaction(editingTx.id, payload);
    } else {
      addTransaction(payload);
    }
  }

  function handleConfirmDelete() {
    if (txToDelete) {
      deleteTransaction(txToDelete.id);
      setTxToDelete(null);
    }
  }

  return (
    <>
      <Header
        title="Transactions"
        subtitle="Add, edit, search, and filter all of your income and expenses."
        onMenuClick={onMenuClick}
        onAddClick={handleOpenAdd}
      />

      <main className="page-content">
        {/* Search & Filter Panel */}
        <section className="card filters-card" aria-label="Transaction filters">
          <div className="filters-grid">
            <div className="form-group filter-search">
              <label htmlFor="filter-search" className="form-label">
                Search Title
              </label>
              <div className="input-wrapper">
                <Search size={16} className="input-icon" />
                <input
                  id="filter-search"
                  type="text"
                  className="form-input with-icon"
                  placeholder="Search by transaction title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="filter-type" className="form-label">
                Type
              </label>
              <select
                id="filter-type"
                className="form-select"
                value={typeFilter}
                onChange={(e) => handleTypeFilterChange(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="filter-category" className="form-label">
                Category
              </label>
              <select
                id="filter-category"
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="filter-from" className="form-label">
                From Date
              </label>
              <input
                id="filter-from"
                type="date"
                className="form-input"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="filter-to" className="form-label">
                To Date
              </label>
              <input
                id="filter-to"
                type="date"
                className="form-input"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-summary-bar">
            <div className="filter-totals">
              <div className="filter-total-item">
                Showing <strong>{filteredTransactions.length}</strong> of{' '}
                <strong>{transactions.length}</strong>
              </div>
              <div className="filter-total-item income">
                Income: <strong className="tabular-nums">{formatCurrency(filteredTotals.totalIncome, currency)}</strong>
              </div>
              <div className="filter-total-item expense">
                Expenses: <strong className="tabular-nums">{formatCurrency(filteredTotals.totalExpenses, currency)}</strong>
              </div>
              <div className="filter-total-item">
                Net:{' '}
                <strong
                  className="tabular-nums"
                  style={{
                    color: filteredTotals.balance >= 0 ? 'var(--income)' : 'var(--expense)',
                  }}
                >
                  {formatCurrency(filteredTotals.balance, currency, { showSign: true })}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <select
                aria-label="Sort transactions"
                className="form-select"
                style={{ width: 'auto', minWidth: 155, height: 36, fontSize: '0.84rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="amount_high">Sort: Highest Amount</option>
                <option value="amount_low">Sort: Lowest Amount</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Transactions Table */}
        <section className="card" style={{ padding: '12px 16px 16px' }}>
          <TransactionTable
            transactions={filteredTransactions}
            currency={currency}
            onEdit={handleOpenEdit}
            onDelete={(tx) => setTxToDelete(tx)}
            onAddNew={transactions.length === 0 ? handleOpenAdd : undefined}
            emptyTitle={
              transactions.length === 0
                ? 'No transactions recorded yet'
                : 'No matching transactions'
            }
            emptyDescription={
              transactions.length === 0
                ? 'Click "Add Transaction" to start tracking your income and expenses.'
                : 'Try changing your search keyword, category, type, or date filters.'
            }
          />
        </section>
      </main>

      <TransactionForm
        isOpen={isFormOpen}
        transaction={editingTx}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmationModal
        isOpen={Boolean(txToDelete)}
        title="Delete Transaction"
        message={
          txToDelete
            ? `Are you sure you want to delete "${txToDelete.title}" (${formatCurrency(
                txToDelete.amount,
                currency
              )})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTxToDelete(null)}
      />
    </>
  );
}
