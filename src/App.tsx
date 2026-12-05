import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AppShell } from './components/layout/AppShell';
import { RecordTransactionModal } from './components/modals/RecordTransactionModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  fetchSummary,
  fetchCashFlow,
  fetchTransactions,
  createTransaction,
  deleteTransaction,
  clearAuthSession,
  getAuthSession,
} from './services/api';
import {
  AppRoute,
  AuthSession,
  BudgetItem,
  CashFlowPoint,
  CategoryItem,
  CreateTransactionPayload,
  MonthSelection,
  SummaryData,
  Transaction,
  TransactionType,
} from './types';
import {
  DEFAULT_BUDGETS,
  DEFAULT_CATEGORIES,
  filterTransactionsByMonth,
  loadStoredBudgets,
  loadStoredCategories,
  loadStoredTheme,
  saveStoredBudgets,
  saveStoredCategories,
  saveStoredTheme,
  shiftMonth,
} from './utils/finance';

const VALID_ROUTES: AppRoute[] = ['dashboard', 'transactions', 'budgets', 'settings'];

function getRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase() as AppRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'dashboard';
}

function getCurrentMonthSelection(): MonthSelection {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() => getRouteFromHash());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => loadStoredTheme());
  const [selectedMonth, setSelectedMonth] = useState<MonthSelection>(() =>
    getCurrentMonthSelection()
  );

  const [categories, setCategories] = useState<CategoryItem[]>(() => loadStoredCategories());
  const [budgets, setBudgets] = useState<BudgetItem[]>(() => loadStoredBudgets());

  const [session, setSession] = useState<AuthSession | null>(() => getAuthSession());
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const hasAutoAlignedMonth = useRef(false);

  const [summary, setSummary] = useState<SummaryData>({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsGoal: { target: 5000, achievedPercent: 0 },
  });
  const [cashFlow, setCashFlow] = useState<CashFlowPoint[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Sync route with browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((route: AppRoute) => {
    setActiveRoute(route);
    const targetHash = `#/${route}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  useEffect(() => {
    saveStoredTheme(isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    saveStoredCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveStoredBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    if (!session) {
      clearAuthSession();
      setHasLoadedOnce(false);
      hasAutoAlignedMonth.current = false;
      return;
    }

    localStorage.setItem('finance-tracker-auth', JSON.stringify(session));
  }, [session]);

  // Silently pre-warm the backend on initial load without blocking the UI
  useEffect(() => {
    const backendUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
    if (!backendUrl) return;

    fetch(`${backendUrl}/api/health`, {
      method: 'GET',
      cache: 'no-store',
    }).catch(() => {
      // Background warm-up ping: silently ignore failures
    });
  }, []);

  const renderLoadingCard = (title: string, subtitle: string) => (
    <div
      className={`min-h-screen flex items-center justify-center px-6 transition-colors duration-200 ${
        isDarkMode ? 'bg-[#121114] text-[#f5f5f4]' : 'bg-[#F4F7FA] text-slate-900'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-2xl border p-8 text-center shadow-soft ${
          isDarkMode ? 'border-white/[0.08] bg-[#1a181c]' : 'border-slate-200 bg-[#FFFFFF]'
        }`}
      >
        <div className="mb-4 flex justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
        </div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className={`mt-2 text-sm ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
          {subtitle}
        </p>
      </div>
    </div>
  );

  const loadData = useCallback(async () => {
    if (!session) return;

    setIsLoadingData(true);
    setDataError('');

    try {
      const [sum, flow, txs] = await Promise.all([
        fetchSummary(),
        fetchCashFlow(),
        fetchTransactions(),
      ]);

      setSummary(sum);
      setCashFlow(flow);
      setTransactions(txs);
      setHasLoadedOnce(true);

      // If current calendar month has no records on first load, jump to latest transaction month
      if (!hasAutoAlignedMonth.current && txs.length > 0) {
        hasAutoAlignedMonth.current = true;
        const currentSel = getCurrentMonthSelection();
        const currentHasData = filterTransactionsByMonth(txs, currentSel).length > 0;
        if (!currentHasData) {
          const sortedDates = txs
            .map((t) => t.date)
            .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
            .sort();
          const latest = sortedDates[sortedDates.length - 1];
          if (latest) {
            const [yr, mo] = latest.split('-').map(Number);
            setSelectedMonth({ year: yr, month: mo - 1 });
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load financial data';
      if (message.includes('401')) {
        clearAuthSession();
        setSession(null);
        setHasLoadedOnce(false);
        return;
      }
      setDataError(message);
      console.error('Failed to load data:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [loadData, session]);

  const handleCreateTransaction = async (payload: CreateTransactionPayload) => {
    if (!session) return;
    await createTransaction(payload);

    // Align selected month to the new transaction's month so the user sees it immediately
    if (/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
      const [yr, mo] = payload.date.split('-').map(Number);
      setSelectedMonth({ year: yr, month: mo - 1 });
    }

    await loadData();
  };

  const handleDeleteTransaction = async (id: number) => {
    if (!session) return;
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        setDataError('');
        await deleteTransaction(id);
        await loadData();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete transaction';
        setDataError(message);
      }
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setHasLoadedOnce(false);
    setDataError('');
  };

  // Category Manager handlers
  const handleAddCategory = (name: string, type: TransactionType, color: string) => {
    const id = `${type}-${Date.now()}`;
    setCategories((prev) => [...prev, { id, name, type, color }]);
  };

  const handleUpdateCategory = (id: string, name: string, color: string) => {
    const existing = categories.find((cat) => cat.id === id);
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, name, color } : cat))
    );
    if (existing && existing.name !== name) {
      setBudgets((prev) =>
        prev.map((b) =>
          b.category.toLowerCase() === existing.name.toLowerCase()
            ? { ...b, category: name }
            : b
        )
      );
    }
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  // Budget handlers
  const handleSaveBudget = (category: string, target: number, existingId?: string) => {
    if (existingId) {
      setBudgets((prev) =>
        prev.map((b) => (b.id === existingId ? { ...b, category, target } : b))
      );
      return;
    }

    setBudgets((prev) => {
      const match = prev.find((b) => b.category.toLowerCase() === category.toLowerCase());
      if (match) {
        return prev.map((b) => (b.id === match.id ? { ...b, target } : b));
      }
      return [...prev, { id: `budget-${Date.now()}`, category, target }];
    });
  };

  const handleDeleteBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  const handleResetDemoData = async () => {
    setCategories(DEFAULT_CATEGORIES);
    setBudgets(DEFAULT_BUDGETS);
    hasAutoAlignedMonth.current = false;
    await loadData();
  };

  // Month-filtered transactions & KPIs
  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const monthlyIncome = useMemo(
    () =>
      monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [monthTransactions]
  );

  const monthlyExpenses = useMemo(
    () =>
      monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [monthTransactions]
  );

  // If not authenticated, render login/signup screen immediately without delay
  if (!session) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center px-3 py-6 transition-colors duration-200 ${
          isDarkMode
            ? 'bg-[#121114] text-[#f5f5f4] selection:bg-blue-600 selection:text-white'
            : 'bg-[#F4F7FA] text-slate-900 selection:bg-blue-200 selection:text-slate-900'
        }`}
      >
        <AuthScreen isDarkMode={isDarkMode} onAuthSuccess={setSession} />
      </div>
    );
  }

  // Only show the full-screen loader on initial cold load before any dashboard data has arrived
  if (isLoadingData && !hasLoadedOnce) {
    return renderLoadingCard(
      'Loading your dashboard...',
      'Preparing your financial overview...'
    );
  }

  return (
    <>
      <AppShell
        activeRoute={activeRoute}
        onNavigate={navigateTo}
        onOpenAddModal={() => setIsModalOpen(true)}
        selectedMonth={selectedMonth}
        onPrevMonth={() => setSelectedMonth((prev) => shiftMonth(prev, -1))}
        onNextMonth={() => setSelectedMonth((prev) => shiftMonth(prev, 1))}
        onResetCurrentMonth={() => setSelectedMonth(getCurrentMonthSelection())}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        userName={session.user.username}
        onLogout={handleLogout}
      >
        {dataError && (
          <div
            className={`mb-3 sm:mb-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
              isDarkMode
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <span>{dataError}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={loadData}
                className="font-semibold underline hover:opacity-80"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setDataError('')}
                className="font-semibold hover:opacity-80"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {activeRoute === 'dashboard' && (
          <DashboardPage
            totalBalance={summary.totalBalance}
            monthlyIncome={monthlyIncome}
            monthlyExpenses={monthlyExpenses}
            monthTransactions={monthTransactions}
            cashFlow={cashFlow}
            categories={categories}
            isDarkMode={isDarkMode}
            onDeleteTransaction={handleDeleteTransaction}
            onNavigateToTransactions={() => navigateTo('transactions')}
          />
        )}

        {activeRoute === 'transactions' && (
          <TransactionsPage
            transactions={monthTransactions}
            selectedMonth={selectedMonth}
            categories={categories}
            isDarkMode={isDarkMode}
            onOpenAddModal={() => setIsModalOpen(true)}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeRoute === 'budgets' && (
          <BudgetsPage
            budgets={budgets}
            monthTransactions={monthTransactions}
            selectedMonth={selectedMonth}
            categories={categories}
            isDarkMode={isDarkMode}
            onSaveBudget={handleSaveBudget}
            onDeleteBudget={handleDeleteBudget}
          />
        )}

        {activeRoute === 'settings' && (
          <SettingsPage
            user={session.user}
            categories={categories}
            isDarkMode={isDarkMode}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            onToggleTheme={() => setIsDarkMode((prev) => !prev)}
            onResetDemoData={handleResetDemoData}
            onLogout={handleLogout}
          />
        )}
      </AppShell>

      <RecordTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransaction}
        isDarkMode={isDarkMode}
        categories={categories}
      />
    </>
  );
}

export default App;
