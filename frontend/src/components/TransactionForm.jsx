import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../services/categories';
import { toDateInputValue } from '../services/format';

const getInitialState = (transaction) => {
  if (transaction) {
    return {
      title: transaction.title || '',
      amount: transaction.amount != null ? String(transaction.amount) : '',
      type: transaction.type || 'expense',
      category: transaction.category || '',
      date: toDateInputValue(transaction.date),
    };
  }
  return {
    title: '',
    amount: '',
    type: 'expense',
    category: EXPENSE_CATEGORIES[0],
    date: toDateInputValue(null),
  };
};

export default function TransactionForm({
  isOpen,
  editingTransaction,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(() => getInitialState(editingTransaction));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialState(editingTransaction));
      setError('');
    }
  }, [isOpen, editingTransaction]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const baseCategories =
    formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const categoryOptions =
    formData.category && !baseCategories.includes(formData.category)
      ? [formData.category, ...baseCategories]
      : baseCategories;

  const handleTypeChange = (nextType) => {
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category)
        ? prev.category
        : nextCategories[0],
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = formData.title.trim();
    const amount = Number(formData.amount);
    const category = formData.category.trim();

    if (!title) {
      setError('Please enter a transaction title.');
      return;
    }
    if (!formData.amount || !Number.isFinite(amount) || amount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!category) {
      setError('Please choose a category.');
      return;
    }
    if (!formData.date) {
      setError('Please select a valid date.');
      return;
    }

    try {
      await onSubmit({
        title,
        amount,
        type: formData.type,
        category,
        date: formData.date,
      });
    } catch (err) {
      setError(err.message || 'Could not save transaction. Please try again.');
    }
  };

  const isEditing = Boolean(editingTransaction);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-form-title"
      >
        <div className="modal-header">
          <h2 id="transaction-form-title">
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tx-form" noValidate>
          <div className="type-toggle" role="group" aria-label="Transaction type">
            <button
              type="button"
              className={`toggle-btn ${
                formData.type === 'expense' ? 'toggle-expense-active' : ''
              }`}
              onClick={() => handleTypeChange('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              className={`toggle-btn ${
                formData.type === 'income' ? 'toggle-income-active' : ''
              }`}
              onClick={() => handleTypeChange('income')}
            >
              Income
            </button>
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              name="title"
              type="text"
              placeholder={
                formData.type === 'income'
                  ? 'e.g. Monthly Stipend'
                  : 'e.g. Grocery Shopping'
              }
              maxLength={100}
              value={formData.title}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
