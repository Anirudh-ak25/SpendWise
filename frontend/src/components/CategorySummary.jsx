import { PieChart } from 'lucide-react';
import { getCategoryColor } from '../services/categories';
import { formatCurrency } from '../services/format';

export default function CategorySummary({ categories = [], totalExpenses = 0 }) {
  return (
    <section className="panel category-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Expenses by Category</h2>
          <p className="panel-subtitle">
            {totalExpenses > 0
              ? `Total spending: ${formatCurrency(totalExpenses)}`
              : 'Breakdown of your recorded expenses'}
          </p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="empty-state compact-empty">
          <div className="empty-icon">
            <PieChart size={24} />
          </div>
          <p className="empty-title">No expense data yet</p>
          <p className="empty-text">
            Add an expense transaction to see your spending breakdown by category.
          </p>
        </div>
      ) : (
        <ul className="category-list">
          {categories.map((item) => {
            const color = getCategoryColor(item.category);
            const width = Math.min(Math.max(item.percentage, 2), 100);
            return (
              <li key={item.category} className="category-item">
                <div className="category-row">
                  <div className="category-name-wrap">
                    <span
                      className="category-dot"
                      style={{ backgroundColor: color }}
                    />
                    <span className="category-name">{item.category}</span>
                    <span className="category-count">
                      {item.count} {item.count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="category-amount-wrap">
                    <span className="category-amount">
                      {formatCurrency(item.total)}
                    </span>
                    <span className="category-percent">{item.percentage}%</span>
                  </div>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${width}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
