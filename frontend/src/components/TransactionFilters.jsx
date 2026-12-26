import { RotateCcw } from 'lucide-react';
import { ALL_CATEGORIES } from '../services/categories';

export default function TransactionFilters({
  filters,
  onChange,
  onClear,
  extraCategories = [],
}) {
  const categoryOptions = Array.from(
    new Set([...ALL_CATEGORIES, ...extraCategories])
  ).sort();

  const hasActiveFilters = Boolean(
    filters.type || filters.category || filters.date || filters.month
  );

  return (
    <div className="filters-bar" aria-label="Filter transactions">
      <div className="filter-group">
        <label htmlFor="filter-type">Type</label>
        <select
          id="filter-type"
          value={filters.type}
          onChange={(e) => onChange({ ...filters, type: e.target.value })}
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-month">Month</label>
        <input
          id="filter-month"
          type="month"
          value={filters.month}
          onChange={(e) =>
            onChange({ ...filters, month: e.target.value, date: '' })
          }
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-date">Date</label>
        <input
          id="filter-date"
          type="date"
          value={filters.date}
          onChange={(e) =>
            onChange({ ...filters, date: e.target.value, month: '' })
          }
        />
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn-secondary filter-clear-btn"
          onClick={onClear}
        >
          <RotateCcw size={15} />
          <span>Clear Filters</span>
        </button>
      )}
    </div>
  );
}
