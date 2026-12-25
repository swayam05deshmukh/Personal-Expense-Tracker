import { ArrowDownLeft, ArrowUpRight, Pencil, Receipt, Trash2 } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import EmptyState from './EmptyState';

export default function TransactionTable({
  transactions = [],
  currency = 'INR',
  onEdit,
  onDelete,
  onAddNew,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Add your first income or expense transaction, or adjust your active filters.',
}) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onAddNew ? 'Add Transaction' : undefined}
        onAction={onAddNew}
      />
    );
  }

  return (
    <div className="table-wrapper">
      <table className="tx-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Payment</th>
            <th className="text-right">Amount</th>
            {(onEdit || onDelete) && <th className="text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const dotColor = CATEGORY_COLORS[tx.category] || '#64748b';
            return (
              <tr key={tx.id}>
                <td>
                  <div className="tx-title-cell">
                    <div className={`tx-icon-circle ${tx.type}`} aria-hidden="true">
                      {isIncome ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <div className="tx-title-text">{tx.title}</div>
                      <div className="tx-sub-meta">
                        {isIncome ? 'Income' : 'Expense'}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="category-badge">
                    <span className="color-dot" style={{ backgroundColor: dotColor }} />
                    {tx.category}
                  </span>
                </td>
                <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                  {formatDate(tx.date)}
                </td>
                <td>
                  <span className="payment-pill">{tx.paymentMethod}</span>
                </td>
                <td className="text-right">
                  <span className={`tx-amount tabular-nums ${tx.type}`}>
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </td>
                {(onEdit || onDelete) && (
                  <td className="text-right">
                    <div className="tx-actions">
                      {onEdit && (
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          onClick={() => onEdit(tx)}
                          title="Edit transaction"
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm danger"
                          onClick={() => onDelete(tx)}
                          title="Delete transaction"
                          aria-label={`Delete ${tx.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
