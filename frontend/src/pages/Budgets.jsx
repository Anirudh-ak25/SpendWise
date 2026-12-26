import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  PiggyBank,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatMonthLabel } from '../services/format';

export default function Budgets({
  selectedMonth,
  budget,
  loading,
  isSaving,
  onMonthChange,
  onSaveBudget,
}) {
  const [amountInput, setAmountInput] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (budget?.hasBudget) {
      setAmountInput(String(budget.budgetAmount));
    } else {
      setAmountInput('');
    }
    setFormError('');
  }, [budget, selectedMonth]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);

    if (!amountInput.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid budget amount greater than 0.');
      return;
    }

    setFormError('');
    try {
      await onSaveBudget(selectedMonth, numericAmount);
    } catch (err) {
      setFormError(err.message || 'Could not save budget. Please try again.');
    }
  };

  const monthLabel = formatMonthLabel(selectedMonth);
  const hasBudget = Boolean(budget?.hasBudget);
  const budgetAmount = budget?.budgetAmount ?? 0;
  const totalSpent = budget?.totalSpent ?? 0;
  const remaining = budget?.remaining ?? 0;
  const percentageUsed = budget?.percentageUsed ?? 0;
  const isExceeded = Boolean(budget?.isExceeded);
  const isNearLimit = hasBudget && !isExceeded && percentageUsed >= 80;

  const barWidth = Math.min(Math.max(percentageUsed, 0), 100);
  const barClass = isExceeded
    ? 'budget-bar-danger'
    : isNearLimit
    ? 'budget-bar-warning'
    : 'budget-bar-ok';

  return (
    <div className="page-stack">
      <section className="panel month-selector-panel">
        <div className="month-selector-row">
          <div className="month-selector-label">
            <Calendar size={18} />
            <div>
              <h2 className="panel-title">Select Month</h2>
              <p className="panel-subtitle">
                View spending and manage your budget for {monthLabel}
              </p>
            </div>
          </div>

          <input
            type="month"
            id="budget-month-picker"
            className="month-input"
            aria-label="Select budget month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) onMonthChange(e.target.value);
            }}
          />
        </div>
      </section>

      {loading && !budget ? (
        <LoadingSpinner label="Loading monthly budget..." />
      ) : (
        <>
          {isExceeded && (
            <div className="budget-alert budget-alert-danger" role="alert">
              <AlertTriangle size={20} />
              <div>
                <strong>Budget Exceeded!</strong> You have spent{' '}
                <strong>{formatCurrency(totalSpent)}</strong> against your{' '}
                <strong>{formatCurrency(budgetAmount)}</strong> budget for{' '}
                {monthLabel} ({formatCurrency(Math.abs(remaining))} over limit).
              </div>
            </div>
          )}

          {isNearLimit && (
            <div className="budget-alert budget-alert-warning" role="status">
              <AlertTriangle size={20} />
              <div>
                <strong>Approaching Budget Limit.</strong> You have used{' '}
                <strong>{percentageUsed}%</strong> of your {monthLabel} budget
                with <strong>{formatCurrency(remaining)}</strong> remaining.
              </div>
            </div>
          )}

          {hasBudget && !isExceeded && !isNearLimit && (
            <div className="budget-alert budget-alert-ok" role="status">
              <CheckCircle2 size={20} />
              <div>
                <strong>On Track.</strong> You still have{' '}
                <strong>{formatCurrency(remaining)}</strong> remaining in your{' '}
                {monthLabel} budget.
              </div>
            </div>
          )}

          <section className="summary-grid" aria-label="Budget summary">
            <article className="summary-card card-balance">
              <div className="summary-card-top">
                <span className="summary-label">Monthly Budget</span>
                <div className="summary-icon icon-budget">
                  <PiggyBank size={20} />
                </div>
              </div>
              <p className="summary-value value-balance">
                {hasBudget ? formatCurrency(budgetAmount) : 'Not Set'}
              </p>
              <span className="summary-caption">Spending limit for {monthLabel}</span>
            </article>

            <article className="summary-card card-expense">
              <div className="summary-card-top">
                <span className="summary-label">Spent This Month</span>
                <div className="summary-icon icon-expense">
                  <TrendingDown size={20} />
                </div>
              </div>
              <p className="summary-value value-expense">
                {formatCurrency(totalSpent)}
              </p>
              <span className="summary-caption">Total expenses in {monthLabel}</span>
            </article>

            <article
              className={`summary-card ${
                !hasBudget
                  ? 'card-balance'
                  : isExceeded
                  ? 'card-expense'
                  : 'card-income'
              }`}
            >
              <div className="summary-card-top">
                <span className="summary-label">Remaining Budget</span>
                <div
                  className={`summary-icon ${
                    isExceeded ? 'icon-expense' : 'icon-income'
                  }`}
                >
                  <Wallet size={20} />
                </div>
              </div>
              <p
                className={`summary-value ${
                  !hasBudget
                    ? 'value-balance'
                    : isExceeded
                    ? 'value-expense'
                    : 'value-income'
                }`}
              >
                {hasBudget ? formatCurrency(remaining) : '—'}
              </p>
              <span className="summary-caption">
                {!hasBudget
                  ? 'Set a budget below to calculate'
                  : isExceeded
                  ? 'Over budget limit'
                  : 'Available to spend this month'}
              </span>
            </article>
          </section>

          <div className="dashboard-grid budget-bottom-grid">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Spending Progress</h2>
                  <p className="panel-subtitle">
                    {hasBudget
                      ? `${percentageUsed}% of your ${monthLabel} budget used`
                      : `No spending limit configured for ${monthLabel} yet`}
                  </p>
                </div>
                {hasBudget && (
                  <span
                    className={`budget-percent-pill ${
                      isExceeded
                        ? 'pill-danger'
                        : isNearLimit
                        ? 'pill-warning'
                        : 'pill-ok'
                    }`}
                  >
                    {percentageUsed}%
                  </span>
                )}
              </div>

              {hasBudget ? (
                <div className="budget-progress-detail">
                  <div className="progress-track progress-track-lg">
                    <div
                      className={`progress-fill ${barClass}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="budget-scale">
                    <span>₹0.00</span>
                    <span>Target: {formatCurrency(budgetAmount)}</span>
                  </div>
                </div>
              ) : (
                <div className="empty-state compact-empty">
                  <div className="empty-icon">
                    <PiggyBank size={24} />
                  </div>
                  <p className="empty-title">No budget set for {monthLabel}</p>
                  <p className="empty-text">
                    Use the form beside this card to set your monthly spending
                    goal and track progress automatically.
                  </p>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">
                    {hasBudget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
                  </h2>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="tx-form" noValidate>
                {formError && (
                  <div className="form-error" role="alert">
                    {formError}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="budget-amount-input">
                    Budget Amount (₹)
                  </label>
                  <input
                    id="budget-amount-input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="e.g. 15000"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      if (formError) setFormError('');
                    }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={isSaving || loading}
                >
                  {isSaving
                    ? 'Saving...'
                    : hasBudget
                    ? 'Update Budget'
                    : 'Set Budget'}
                </button>
              </form>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
