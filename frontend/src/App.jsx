import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import AlertBanner from './components/AlertBanner';
import ConfirmDialog from './components/ConfirmDialog';
import Sidebar from './components/Sidebar';
import TransactionForm from './components/TransactionForm';
import Budgets from './pages/Budgets';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import {
  createTransaction,
  deleteTransaction,
  fetchBudget,
  fetchSummary,
  fetchTransactions,
  saveBudget,
  updateTransaction,
} from './services/api';
import { getCurrentMonthValue } from './services/format';

const EMPTY_FILTERS = { type: '', category: '', month: '', date: '' };

const PAGE_TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Track your income, expenses and spending habits at a glance.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Filter, review, edit or delete your recorded transactions.',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Set monthly spending limits and monitor your remaining budget.',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthValue());
  const [budget, setBudget] = useState(null);
  const [loadingBudget, setLoadingBudget] = useState(true);
  const [savingBudget, setSavingBudget] = useState(false);

  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  useEffect(() => {
    if (!notification || notification.type !== 'success') return;
    const timer = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const response = await fetchSummary();
      setSummary(response.data);
    } catch (err) {
      showNotification('error', err.message);
    } finally {
      setLoadingSummary(false);
    }
  }, [showNotification]);

  const loadTransactions = useCallback(
    async (activeFilters) => {
      setLoadingTransactions(true);
      try {
        const response = await fetchTransactions(activeFilters);
        setTransactions(response.data || []);
      } catch (err) {
        showNotification('error', err.message);
      } finally {
        setLoadingTransactions(false);
      }
    },
    [showNotification]
  );

  const loadBudget = useCallback(
    async (month) => {
      setLoadingBudget(true);
      try {
        const response = await fetchBudget(month);
        setBudget(response.data);
      } catch (err) {
        showNotification('error', err.message);
      } finally {
        setLoadingBudget(false);
      }
    },
    [showNotification]
  );

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadTransactions(filters);
  }, [filters, loadTransactions]);

  useEffect(() => {
    loadBudget(selectedMonth);
  }, [selectedMonth, loadBudget]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 901px)');
    const handleViewportChange = (event) => {
      if (event.matches) setIsSidebarOpen(false);
    };
    handleViewportChange(mediaQuery);
    mediaQuery.addEventListener('change', handleViewportChange);
    return () => mediaQuery.removeEventListener('change', handleViewportChange);
  }, []);

  const extraCategories = useMemo(() => {
    const fromSummary = (summary?.categoryBreakdown || []).map((c) => c.category);
    const fromList = transactions.map((t) => t.category);
    return Array.from(new Set([...fromSummary, ...fromList]));
  }, [summary, transactions]);

  const refreshAfterMutation = useCallback(async () => {
    await Promise.all([
      loadSummary(),
      loadTransactions(filters),
      loadBudget(selectedMonth),
    ]);
  }, [loadSummary, loadTransactions, filters, loadBudget, selectedMonth]);

  const handleOpenAddForm = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (tx) => {
    setEditingTransaction(tx);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingTransaction(null);
  };

  const handleSaveTransaction = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction._id, payload);
        showNotification('success', 'Transaction updated successfully.');
      } else {
        await createTransaction(payload);
        showNotification('success', 'Transaction added successfully.');
      }
      setIsFormOpen(false);
      setEditingTransaction(null);
      await refreshAfterMutation();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTransaction) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(deletingTransaction._id);
      setDeletingTransaction(null);
      showNotification('success', 'Transaction deleted successfully.');
      await refreshAfterMutation();
    } catch (err) {
      setDeletingTransaction(null);
      showNotification('error', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveBudget = async (month, amount) => {
    setSavingBudget(true);
    try {
      const response = await saveBudget(month, amount);
      setBudget(response.data);
      showNotification('success', 'Monthly budget saved successfully.');
    } finally {
      setSavingBudget(false);
    }
  };

  const currentHeader = PAGE_TITLES[activePage];

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        onOpenAddForm={handleOpenAddForm}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="main-content">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="page-title">{currentHeader.title}</h1>
              <p className="page-subtitle">{currentHeader.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary header-add-btn"
            onClick={handleOpenAddForm}
          >
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </header>

        <AlertBanner
          notification={notification}
          onDismiss={() => setNotification(null)}
        />

        {activePage === 'dashboard' && (
          <Dashboard
            summary={summary}
            loading={loadingSummary}
            budget={budget}
            loadingBudget={loadingBudget}
            onManageBudget={() => setActivePage('budgets')}
            onViewAll={() => setActivePage('transactions')}
            onEdit={handleOpenEditForm}
            onDelete={setDeletingTransaction}
          />
        )}

        {activePage === 'transactions' && (
          <Transactions
            transactions={transactions}
            loading={loadingTransactions}
            filters={filters}
            extraCategories={extraCategories}
            onFiltersChange={setFilters}
            onClearFilters={() => setFilters(EMPTY_FILTERS)}
            onEdit={handleOpenEditForm}
            onDelete={setDeletingTransaction}
          />
        )}

        {activePage === 'budgets' && (
          <Budgets
            selectedMonth={selectedMonth}
            budget={budget}
            loading={loadingBudget}
            isSaving={savingBudget}
            onMonthChange={setSelectedMonth}
            onSaveBudget={handleSaveBudget}
          />
        )}
      </main>

      <TransactionForm
        isOpen={isFormOpen}
        editingTransaction={editingTransaction}
        isSubmitting={isSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSaveTransaction}
      />

      <ConfirmDialog
        transaction={deletingTransaction}
        isDeleting={isDeleting}
        onCancel={() => {
          if (!isDeleting) setDeletingTransaction(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
