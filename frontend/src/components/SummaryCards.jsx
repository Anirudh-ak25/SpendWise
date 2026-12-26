import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency } from '../services/format';

export default function SummaryCards({
  totalIncome = 0,
  totalExpenses = 0,
  balance = 0,
}) {
  const isNegativeBalance = balance < 0;

  return (
    <section className="summary-grid" aria-label="Financial summary">
      <article className="summary-card card-income">
        <div className="summary-card-top">
          <span className="summary-label">Total Income</span>
          <div className="summary-icon icon-income">
            <TrendingUp size={20} />
          </div>
        </div>
        <p className="summary-value value-income">{formatCurrency(totalIncome)}</p>
        <span className="summary-caption">All recorded inflows</span>
      </article>

      <article className="summary-card card-expense">
        <div className="summary-card-top">
          <span className="summary-label">Total Expenses</span>
          <div className="summary-icon icon-expense">
            <TrendingDown size={20} />
          </div>
        </div>
        <p className="summary-value value-expense">
          {formatCurrency(totalExpenses)}
        </p>
        <span className="summary-caption">All recorded outflows</span>
      </article>

      <article className="summary-card card-balance">
        <div className="summary-card-top">
          <span className="summary-label">Available Balance</span>
          <div className="summary-icon icon-balance">
            <Wallet size={20} />
          </div>
        </div>
        <p
          className={`summary-value ${
            isNegativeBalance ? 'value-expense' : 'value-balance'
          }`}
        >
          {formatCurrency(balance)}
        </p>
        <span className="summary-caption">
          {isNegativeBalance ? 'Spending exceeds income' : 'Income minus expenses'}
        </span>
      </article>
    </section>
  );
}
