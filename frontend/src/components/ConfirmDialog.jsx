import { AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../services/format';

export default function ConfirmDialog({
  transaction,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  if (!transaction) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div
        className="modal-card confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
      >
        <div className="confirm-icon">
          <AlertTriangle size={22} />
        </div>
        <h2 id="confirm-delete-title" className="confirm-title">
          Delete Transaction?
        </h2>
        <p className="confirm-text">
          Are you sure you want to delete{' '}
          <strong>{transaction.title}</strong> ({formatCurrency(transaction.amount)}
          )? This action cannot be undone.
        </p>
        <div className="modal-actions confirm-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
