import { ArrowRight } from 'lucide-react';
import BudgetOverview from '../components/BudgetOverview';
import CategorySummary from '../components/CategorySummary';
import LoadingSpinner from '../components/LoadingSpinner';
import SummaryCards from '../components/SummaryCards';
import TransactionTable from '../components/TransactionTable';

export default function Dashboard({
  summary,
  loading,
  budget,
  loadingBudget,
  onManageBudget,
  onViewAll,
  onEdit,
  onDelete,
}) {
  if (loading && !summary) {
    return <LoadingSpinner label="Loading your financial summary..." />;
  }

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const balance = summary?.balance ?? 0;
  const categories = summary?.categoryBreakdown ?? [];
  const recentTransactions = summary?.recentTransactions ?? [];

  return (
    <div className="page-stack">
      <SummaryCards
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        balance={balance}
      />

      <BudgetOverview
        budget={budget}
        loading={loadingBudget}
        onManage={onManageBudget}
      />

      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Recent Transactions</h2>
              <p className="panel-subtitle">Your latest 5 entries</p>
            </div>
            <button
              type="button"
              className="link-btn"
              onClick={onViewAll}
            >
              <span>View all</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <TransactionTable
            transactions={recentTransactions}
            compact
            onEdit={onEdit}
            onDelete={onDelete}
            emptyTitle="No transactions yet"
            emptyMessage="Click 'Add Transaction' to record your first income or expense."
          />
        </section>

        <CategorySummary categories={categories} totalExpenses={totalExpenses} />
      </div>
    </div>
  );
}
