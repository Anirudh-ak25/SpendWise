import { AlertTriangle, ArrowRight, PiggyBank } from 'lucide-react';
import { formatCurrency, formatMonthLabel } from '../services/format';

export default function BudgetOverview({ budget, loading, onManage }) {
  const monthLabel = formatMonthLabel(budget?.month);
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
    <section className="panel budget-overview-panel" aria-label="Monthly budget overview">
      <div className="panel-header budget-overview-header">
        <div className="budget-title-group">
          <div
            className={`summary-icon ${
              isExceeded ? 'icon-expense' : 'icon-budget'
            }`}
          >
            <PiggyBank size={20} />
          </div>
          <div>
            <h2 className="panel-title">Monthly Budget ({monthLabel})</h2>
            <p className="panel-subtitle">
              {loading
                ? 'Checking budget status...'
                : hasBudget
                ? `${formatCurrency(totalSpent)} spent of ${formatCurrency(
                    budgetAmount
                  )}`
                : `${formatCurrency(
                    totalSpent
                  )} spent this month · No budget limit set yet`}
            </p>
          </div>
        </div>

        <button type="button" className="link-btn" onClick={onManage}>
          <span>{hasBudget ? 'Manage Budget' : 'Set Budget'}</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {hasBudget ? (
        <div className="budget-overview-body">
          <div className="budget-bar-meta">
            <span className="budget-bar-label">
              {isExceeded ? (
                <span className="budget-warning-inline">
                  <AlertTriangle size={15} />
                  Over budget by {formatCurrency(Math.abs(remaining))}
                </span>
              ) : (
                `${formatCurrency(remaining)} remaining`
              )}
            </span>
            <span
              className={`budget-percent-pill ${
                isExceeded
                  ? 'pill-danger'
                  : isNearLimit
                  ? 'pill-warning'
                  : 'pill-ok'
              }`}
            >
              {percentageUsed}% used
            </span>
          </div>

          <div className="progress-track progress-track-lg">
            <div
              className={`progress-fill ${barClass}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="budget-unset-hint">
          Set a monthly spending limit to track remaining funds and receive alerts
          if your expenses go over budget.
        </p>
      )}
    </section>
  );
}
