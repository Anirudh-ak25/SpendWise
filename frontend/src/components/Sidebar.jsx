import {
  LayoutDashboard,
  ListOrdered,
  PiggyBank,
  PlusCircle,
  Wallet,
  X,
} from 'lucide-react';

export default function Sidebar({
  activePage,
  onSelectPage,
  onOpenAddForm,
  isOpen,
  onClose,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ListOrdered },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
  ];

  const handleNavClick = (pageId) => {
    onSelectPage(pageId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Wallet size={20} />
          </div>
          <div>
            <span className="brand-name">SpendWise</span>
            <span className="brand-tagline">Expense Tracker</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => {
              onOpenAddForm();
              onClose();
            }}
          >
            <PlusCircle size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </aside>
    </>
  );
}
