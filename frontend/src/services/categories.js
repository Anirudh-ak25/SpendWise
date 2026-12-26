export const EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Entertainment',
  'Healthcare',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Scholarship',
  'Investment',
  'Gift',
  'Other',
];

export const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

const CATEGORY_COLORS = {
  Food: '#f97316',
  Rent: '#6366f1',
  Travel: '#0ea5e9',
  Shopping: '#ec4899',
  Bills: '#eab308',
  Education: '#8b5cf6',
  Entertainment: '#14b8a6',
  Healthcare: '#ef4444',
  Salary: '#10b981',
  Freelance: '#22c55e',
  Scholarship: '#06b6d4',
  Investment: '#3b82f6',
  Gift: '#f43f5e',
  Other: '#64748b',
};

export const getCategoryColor = (category) => CATEGORY_COLORS[category] || '#64748b';
