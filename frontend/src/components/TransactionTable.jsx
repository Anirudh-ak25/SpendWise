import { Pencil, Receipt, Trash2 } from 'lucide-react';
import { getCategoryColor } from '../services/categories';
import { formatCurrency, formatDate } from '../services/format';

export default function TransactionTable({
  transactions = [],
  onEdit,
  onDelete,
  compact = false,
  emptyTitle = 'No transactions found',
  emptyMessage = 'Add your first income or expense transaction to start tracking.',
}) {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Receipt size={26} />
        </div>
        <p className="empty-title">{emptyTitle}</p>
        <p className="empty-text">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className={`tx-table ${compact ? 'tx-table-compact' : ''}`}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            {!compact && <th>Type</th>}
            <th>Date</th>
            <th className="text-right">Amount</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const dotColor = getCategoryColor(tx.category);
            return (
              <tr key={tx._id}>
                <td data-label="Title" className="tx-title-cell">
                  {tx.title}
                </td>
                <td data-label="Category">
                  <span className="category-badge">
                    <span
                      className="category-dot"
                      style={{ backgroundColor: dotColor }}
                    />
                    {tx.category}
                  </span>
                </td>
                {!compact && (
                  <td data-label="Type">
                    <span
                      className={`type-badge ${
                        isIncome ? 'badge-income' : 'badge-expense'
                      }`}
                    >
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                )}
                <td data-label="Date" className="tx-date-cell">
                  {formatDate(tx.date)}
                </td>
                <td
                  data-label="Amount"
                  className={`text-right tx-amount-cell ${
                    isIncome ? 'value-income' : 'value-expense'
                  }`}
                >
                  {isIncome ? '+' : '−'}
                  {formatCurrency(tx.amount)}
                </td>
                <td data-label="Actions" className="text-right tx-actions-cell">
                  <div className="action-btns">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(tx)}
                      title="Edit transaction"
                      aria-label={`Edit ${tx.title}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => onDelete(tx)}
                      title="Delete transaction"
                      aria-label={`Delete ${tx.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
