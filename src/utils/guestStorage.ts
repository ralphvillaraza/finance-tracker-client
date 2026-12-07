import {
  BudgetItem,
  CashFlowPoint,
  CategoryItem,
  SummaryData,
  Transaction,
} from '../types';
import { DEFAULT_CATEGORIES } from './finance';

export const GUEST_MODE_KEY = 'finance-tracker-guest-mode';
export const GUEST_TRANSACTIONS_KEY = 'finance-tracker-guest-transactions';
export const GUEST_BUDGETS_KEY = 'finance-tracker-guest-budgets';
export const GUEST_CATEGORIES_KEY = 'finance-tracker-guest-categories';

export function isGuestModeActive(): boolean {
  try {
    return localStorage.getItem(GUEST_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setGuestModeActive(active: boolean): void {
  if (active) {
    localStorage.setItem(GUEST_MODE_KEY, 'true');
  } else {
    localStorage.removeItem(GUEST_MODE_KEY);
  }
}

export function loadGuestTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(GUEST_TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Transaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestTransactions(transactions: Transaction[]): void {
  localStorage.setItem(GUEST_TRANSACTIONS_KEY, JSON.stringify(transactions));
}

export function loadGuestBudgets(): BudgetItem[] {
  try {
    const raw = localStorage.getItem(GUEST_BUDGETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BudgetItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestBudgets(budgets: BudgetItem[]): void {
  localStorage.setItem(GUEST_BUDGETS_KEY, JSON.stringify(budgets));
}

export function loadGuestCategories(): CategoryItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CATEGORIES_KEY);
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

export function saveGuestCategories(categories: CategoryItem[]): void {
  localStorage.setItem(
    GUEST_CATEGORIES_KEY,
    JSON.stringify(categories.map((item) => ({ ...item, is_active: item.is_active ?? true })))
  );
}

export function computeGuestSummary(transactions: Transaction[]): SummaryData {
  let totalIncome = 0;
  let totalExpenses = 0;

  const now = new Date();
  const currentPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    const isCurrentMonth = tx.date.startsWith(currentPrefix);
    if (tx.type === 'income') {
      totalIncome += amt;
      if (isCurrentMonth) monthlyIncome += amt;
    } else {
      totalExpenses += amt;
      if (isCurrentMonth) monthlyExpenses += amt;
    }
  }

  return {
    totalBalance: parseFloat((totalIncome - totalExpenses).toFixed(2)),
    monthlyIncome: parseFloat(monthlyIncome.toFixed(2)),
    monthlyExpenses: parseFloat(monthlyExpenses.toFixed(2)),
    savingsGoal: { target: 5000, achievedPercent: 0 },
  };
}

export function computeGuestCashFlow(transactions: Transaction[]): CashFlowPoint[] {
  const monthMap: Record<string, CashFlowPoint> = {};
  const today = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label =
      d.toLocaleString('en-US', { month: 'short' }) + ' ' + String(d.getFullYear()).slice(-2);
    monthMap[key] = { month: label, income: 0, expenses: 0 };
  }

  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    if (monthMap[key]) {
      if (tx.type === 'income') {
        monthMap[key].income += Number(tx.amount) || 0;
      } else {
        monthMap[key].expenses += Number(tx.amount) || 0;
      }
    }
  }

  return Object.values(monthMap);
}

export function getGuestSyncPayload() {
  const rawTxs = loadGuestTransactions();
  const rawBudgets = loadGuestBudgets();

  const transactions = rawTxs.map((tx) => ({
    type: tx.type,
    amount: Number(tx.amount),
    category: tx.category,
    description: tx.description,
    date: tx.date,
  }));

  const budgets = rawBudgets.map((b) => ({
    category: b.category,
    target: Number(b.target),
  }));

  return {
    transactions,
    budgets,
    hasData: transactions.length > 0 || budgets.length > 0,
  };
}

export function clearAllGuestStorage(): void {
  localStorage.removeItem(GUEST_MODE_KEY);
  localStorage.removeItem(GUEST_TRANSACTIONS_KEY);
  localStorage.removeItem(GUEST_BUDGETS_KEY);
  localStorage.removeItem(GUEST_CATEGORIES_KEY);
}
