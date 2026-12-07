import { BudgetItem, CategoryItem, MonthSelection, Transaction } from '../types';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'exp-housing', name: 'Housing', type: 'expense', color: '#2563EB' },
  { id: 'exp-groceries', name: 'Groceries & Dining', type: 'expense', color: '#10B981' },
  { id: 'exp-transport', name: 'Transportation', type: 'expense', color: '#0EA5E9' },
  { id: 'exp-utilities', name: 'Utilities & Subscriptions', type: 'expense', color: '#6366F1' },
  { id: 'exp-entertainment', name: 'Entertainment', type: 'expense', color: '#F59E0B' },
  { id: 'exp-healthcare', name: 'Healthcare', type: 'expense', color: '#EC4899' },
  { id: 'exp-shopping', name: 'Shopping', type: 'expense', color: '#8B5CF6' },
  { id: 'exp-other', name: 'Other', type: 'expense', color: '#64748B' },
  { id: 'inc-salary', name: 'Salary', type: 'income', color: '#16A34A' },
  { id: 'inc-investments', name: 'Investments', type: 'income', color: '#059669' },
  { id: 'inc-freelance', name: 'Freelance', type: 'income', color: '#0D9488' },
  { id: 'inc-bonus', name: 'Bonus', type: 'income', color: '#22C55E' },
  { id: 'inc-gift', name: 'Gift', type: 'income', color: '#84CC16' },
  { id: 'inc-other', name: 'Other', type: 'income', color: '#64748B' },
];

export const DEFAULT_BUDGETS: BudgetItem[] = [
  { id: 'b-housing', category: 'Housing', target: 1600 },
  { id: 'b-groceries', category: 'Groceries & Dining', target: 450 },
  { id: 'b-transport', category: 'Transportation', target: 200 },
  { id: 'b-utilities', category: 'Utilities & Subscriptions', target: 180 },
  { id: 'b-entertainment', category: 'Entertainment', target: 150 },
];

export const CATEGORY_COLOR_PALETTE = [
  '#2563EB',
  '#10B981',
  '#0EA5E9',
  '#6366F1',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#EF4444',
  '#14B8A6',
  '#64748B',
];

const CATEGORIES_STORAGE_KEY = 'finance-tracker-categories';
const BUDGETS_STORAGE_KEY = 'finance-tracker-budgets';
const THEME_STORAGE_KEY = 'finance-tracker-theme';

export function loadStoredCategories(): CategoryItem[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw) as CategoryItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_CATEGORIES;
    }

    return parsed
      .filter((item) => item?.is_active !== false)
      .map((item) => ({
        ...item,
        is_active: item.is_active ?? true,
      }));
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveStoredCategories(categories: CategoryItem[]): void {
  localStorage.setItem(
    CATEGORIES_STORAGE_KEY,
    JSON.stringify(categories.map((item) => ({ ...item, is_active: item.is_active ?? true })))
  );
}

export function loadStoredBudgets(): BudgetItem[] {
  try {
    const raw = localStorage.getItem(BUDGETS_STORAGE_KEY);
    if (!raw) return DEFAULT_BUDGETS;
    const parsed = JSON.parse(raw) as BudgetItem[];
    return Array.isArray(parsed) ? parsed : DEFAULT_BUDGETS;
  } catch {
    return DEFAULT_BUDGETS;
  }
}

export function saveStoredBudgets(budgets: BudgetItem[]): void {
  localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
}

export function loadStoredTheme(): boolean {
  return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
}

export function saveStoredTheme(isDark: boolean): void {
  localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
}

export function getMonthLabel(selection: MonthSelection): string {
  const date = new Date(selection.year, selection.month, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(selection: MonthSelection, delta: number): MonthSelection {
  const date = new Date(selection.year, selection.month + delta, 1);
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
  };
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  selection: MonthSelection
): Transaction[] {
  const prefix = `${selection.year}-${String(selection.month + 1).padStart(2, '0')}`;
  return transactions.filter((t) => t.date.startsWith(prefix));
}

export function getCategoryColor(
  categoryName: string,
  categories: CategoryItem[],
  fallbackIndex = 0
): string {
  const found = categories.find(
    (c) => c.name.toLowerCase() === categoryName.toLowerCase()
  );
  if (found) return found.color;
  return CATEGORY_COLOR_PALETTE[fallbackIndex % CATEGORY_COLOR_PALETTE.length];
}

export function formatReadableDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
