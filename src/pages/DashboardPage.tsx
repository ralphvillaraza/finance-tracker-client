import React from 'react';
import {
  CashFlowPoint,
  CategoryItem,
  Transaction,
} from '../types';
import { OverviewMetrics } from '../components/dashboard/OverviewMetrics';
import { CategorySpendingChart } from '../components/dashboard/CategorySpendingChart';
import { CashFlowAnalytics } from '../components/dashboard/CashFlowAnalytics';
import { TransactionList } from '../components/dashboard/TransactionList';

interface DashboardPageProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthTransactions: Transaction[];
  cashFlow: CashFlowPoint[];
  categories: CategoryItem[];
  isDarkMode: boolean;
  onDeleteTransaction: (id: number) => void;
  onNavigateToTransactions: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  monthTransactions,
  cashFlow,
  categories,
  isDarkMode,
  onDeleteTransaction,
  onNavigateToTransactions,
}) => {
  return (
    <div className="space-y-3 sm:space-y-6">
      {/* KPI Summary Cards */}
      <section>
        <OverviewMetrics
          totalBalance={totalBalance}
          monthlyIncome={monthlyIncome}
          monthlyExpenses={monthlyExpenses}
          isDarkMode={isDarkMode}
        />
      </section>

      {/* Charts Row: Category Spending Donut + Income vs Expenses Bar Chart */}
      <section className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CategorySpendingChart
            transactions={monthTransactions}
            categories={categories}
            isDarkMode={isDarkMode}
          />
        </div>
        <div className="lg:col-span-7">
          <CashFlowAnalytics
            data={cashFlow}
            isDarkMode={isDarkMode}
          />
        </div>
      </section>

      {/* Compact Recent Transactions */}
      <section>
        <TransactionList
          transactions={monthTransactions}
          categories={categories}
          onDeleteTransaction={onDeleteTransaction}
          onViewAll={onNavigateToTransactions}
          isDarkMode={isDarkMode}
        />
      </section>
    </div>
  );
};
