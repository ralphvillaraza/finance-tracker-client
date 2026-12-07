export type TransactionType = 'income' | 'expense';

export type AppRoute = 'dashboard' | 'transactions' | 'budgets' | 'settings';

export interface MonthSelection {
  year: number;
  month: number; // 0-indexed (0 = January, 11 = December)
}

export interface CategoryItem {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  is_active?: boolean;
}

export interface BudgetItem {
  id: string;
  category: string;
  target: number; // Stored in PHP
}

export interface Transaction {
  id: number;
  user_id: number;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at?: string;
  updated_at?: string;
}

export interface SummaryData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsGoal: {
    target: number;
    achievedPercent: number;
  };
}

export interface CashFlowPoint {
  month: string;
  income: number;
  expenses: number;
}

export interface CreateTransactionPayload {
  type: TransactionType;
  amount: number;
  category: string;
  description?: string | null;
  date: string;
}

export interface FilterState {
  type: 'all' | 'income' | 'expense';
  category: string;
  search: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface VerifySignupPayload {
  email: string;
  code: string;
}

export interface ResendVerificationPayload {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
}
