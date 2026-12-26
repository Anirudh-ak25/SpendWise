import LoadingSpinner from '../components/LoadingSpinner';
import TransactionFilters from '../components/TransactionFilters';
import TransactionTable from '../components/TransactionTable';

export default function Transactions({
  transactions,
  loading,
  filters,
  extraCategories,
  onFiltersChange,
  onClearFilters,
  onEdit,
  onDelete,
}) {
  const hasFilters = Boolean(
    filters.type || filters.category || filters.date || filters.month
  );

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Transaction History</h2>
            <p className="panel-subtitle">
              {loading
                ? 'Refreshing transactions...'
                : `${transactions.length} ${
                    transactions.length === 1 ? 'record' : 'records'
                  } found`}
            </p>
          </div>
        </div>

        <TransactionFilters
          filters={filters}
          onChange={onFiltersChange}
          onClear={onClearFilters}
          extraCategories={extraCategories}
        />

        {loading ? (
          <LoadingSpinner label="Loading transactions..." />
        ) : (
          <TransactionTable
            transactions={transactions}
            onEdit={onEdit}
            onDelete={onDelete}
            emptyTitle={
              hasFilters
                ? 'No matching transactions'
                : 'No transactions recorded yet'
            }
            emptyMessage={
              hasFilters
                ? 'Try changing or clearing your filters to see more records.'
                : "Click 'Add Transaction' above to add your first income or expense."
            }
          />
        )}
      </section>
    </div>
  );
}
