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
  fetchBudgets,
  fetchCategories,
  upsertBudgetApi,
  deleteBudgetApi,
  createCategoryApi,
  updateCategoryApi,
  deleteCategoryApi,
  createTransaction,
  deleteTransaction,
  syncGuestData,
  clearAuthSession,
  getAuthSession,
} from './services/api';
import {
  AppRoute,
  AuthSession,
  AuthUser,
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
import {
  clearAllGuestStorage,
  computeGuestCashFlow,
  computeGuestSummary,
  getGuestSyncPayload,
  isGuestModeActive,
  loadGuestBudgets,
  loadGuestCategories,
  loadGuestTransactions,
  saveGuestBudgets,
  saveGuestCategories,
  saveGuestTransactions,
  setGuestModeActive,
} from './utils/guestStorage';

const VALID_ROUTES: AppRoute[] = ['dashboard', 'transactions', 'budgets', 'settings'];

const GUEST_USER: AuthUser = {
  id: 0,
  username: 'Guest',
  email: 'local@browser.session',
};

function getRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase() as AppRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'dashboard';
}

function getCurrentMonthSelection(): MonthSelection {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function mergeCategories(base: CategoryItem[], extra: CategoryItem[]): CategoryItem[] {
  const seen = new Set(base.map((c) => `${c.type}:${c.name.toLowerCase()}`));
  const merged = [...base];
  for (const item of extra) {
    const key = `${item.type}:${item.name.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

const DEFAULT_ACTIVE_CATEGORIES: CategoryItem[] = DEFAULT_CATEGORIES.map((item) => ({
  ...item,
  is_active: true,
}));

export function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() => getRouteFromHash());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => loadStoredTheme());
  const [selectedMonth, setSelectedMonth] = useState<MonthSelection>(() =>
    getCurrentMonthSelection()
  );

  const [session, setSession] = useState<AuthSession | null>(() => getAuthSession());
  const [isGuestMode, setIsGuestMode] = useState<boolean>(
    () => !getAuthSession() && isGuestModeActive()
  );
  const [showAuthFromGuest, setShowAuthFromGuest] = useState(false);

  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    !getAuthSession() && isGuestModeActive() ? loadGuestCategories() : loadStoredCategories()
  );
  const [budgets, setBudgets] = useState<BudgetItem[]>(() =>
    !getAuthSession() && isGuestModeActive() ? loadGuestBudgets() : loadStoredBudgets()
  );

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [syncNotice, setSyncNotice] = useState('');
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
    if (isGuestMode && !session) {
      saveGuestCategories(categories);
    } else if (session) {
      saveStoredCategories(categories);
    }
  }, [categories, isGuestMode, session]);

  useEffect(() => {
    if (isGuestMode && !session) {
      saveGuestBudgets(budgets);
    } else if (session) {
      saveStoredBudgets(budgets);
    }
  }, [budgets, isGuestMode, session]);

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

  const hydrateGuestState = useCallback(() => {
    const guestTxs = loadGuestTransactions();
    const guestBudgets = loadGuestBudgets();
    const guestCategories = loadGuestCategories();

    setTransactions(guestTxs);
    setBudgets(guestBudgets);
    setCategories(guestCategories);
    setSummary(computeGuestSummary(guestTxs));
    setCashFlow(computeGuestCashFlow(guestTxs));
    setHasLoadedOnce(true);
    setDataError('');
  }, []);

  // Load local guest state whenever Guest Mode is active
  useEffect(() => {
    if (!session && isGuestMode) {
      hydrateGuestState();
    }
  }, [session, isGuestMode, hydrateGuestState]);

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
      const [sum, flow, txs, remoteBudgets, remoteCategories] = await Promise.all([
        fetchSummary(),
        fetchCashFlow(),
        fetchTransactions(),
        fetchBudgets(),
        fetchCategories(),
      ]);

      setSummary(sum);
      setCashFlow(flow);
      setTransactions(txs);
      if (remoteBudgets !== null) {
        setBudgets(remoteBudgets);
      }

      if (remoteCategories.length > 0) {
        setCategories(remoteCategories);
      } else {
        await Promise.all(
          DEFAULT_ACTIVE_CATEGORIES.map((item) =>
            createCategoryApi({
              name: item.name,
              type: item.type,
              color: item.color,
            })
          )
        );
        const seeded = await fetchCategories();
        setCategories(seeded.length > 0 ? seeded : DEFAULT_ACTIVE_CATEGORIES);
      }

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

  const handleContinueAsGuest = () => {
    setGuestModeActive(true);
    setIsGuestMode(true);
    setShowAuthFromGuest(false);
    hydrateGuestState();
    navigateTo('dashboard');
  };

  const handleAuthSuccess = async (newSession: AuthSession) => {
    // Persist auth token immediately so syncGuestData includes Authorization header
    localStorage.setItem('finance-tracker-auth', JSON.stringify(newSession));

    const guestPayload = getGuestSyncPayload();
    const guestCats = loadGuestCategories();
    const storedCats = loadStoredCategories();
    setCategories(mergeCategories(storedCats, guestCats));

    let syncedSummaryNotice = '';
    let syncErrorMessage = '';

    if (guestPayload.hasData) {
      try {
        const result = await syncGuestData({
          transactions: guestPayload.transactions,
          budgets: guestPayload.budgets,
        });
        clearAllGuestStorage();
        syncedSummaryNotice = `Synced ${result.transactionsSynced} transaction${
          result.transactionsSynced === 1 ? '' : 's'
        } and ${result.budgetsSynced} budget${result.budgetsSynced === 1 ? '' : 's'} from Guest Mode to your account.`;
      } catch (err) {
        syncErrorMessage =
          err instanceof Error
            ? `Signed in, but could not sync local guest data: ${err.message}`
            : 'Signed in, but could not sync local guest data.';
      }
    } else {
      clearAllGuestStorage();
      setBudgets(loadStoredBudgets());
    }

    setGuestModeActive(false);
    setIsGuestMode(false);
    setShowAuthFromGuest(false);
    hasAutoAlignedMonth.current = false;
    setSyncNotice(syncedSummaryNotice);
    setDataError(syncErrorMessage);
    setSession(newSession);
    navigateTo('dashboard');
  };

  const handleRetryGuestSync = async () => {
    if (!session) return;
    const guestPayload = getGuestSyncPayload();
    if (!guestPayload.hasData) {
      setDataError('');
      await loadData();
      return;
    }

    try {
      setDataError('');
      const result = await syncGuestData({
        transactions: guestPayload.transactions,
        budgets: guestPayload.budgets,
      });
      clearAllGuestStorage();
      setSyncNotice(
        `Synced ${result.transactionsSynced} transaction${
          result.transactionsSynced === 1 ? '' : 's'
        } and ${result.budgetsSynced} budget${result.budgetsSynced === 1 ? '' : 's'} from Guest Mode to your account.`
      );
      await loadData();
    } catch (err) {
      setDataError(
        err instanceof Error
          ? `Could not sync local guest data: ${err.message}`
          : 'Could not sync local guest data.'
      );
    }
  };

  const handleCreateTransaction = async (payload: CreateTransactionPayload) => {
    const txDescription = payload.description?.trim() || undefined;

    if (isGuestMode && !session) {
      const newTx: Transaction = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        user_id: 0,
        type: payload.type,
        amount: payload.amount,
        category: payload.category,
        description: txDescription || payload.category,
        date: payload.date,
      };
      const next = [newTx, ...transactions].sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.id - a.id;
      });
      saveGuestTransactions(next);
      setTransactions(next);
      setSummary(computeGuestSummary(next));
      setCashFlow(computeGuestCashFlow(next));

      if (/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
        const [yr, mo] = payload.date.split('-').map(Number);
        setSelectedMonth({ year: yr, month: mo - 1 });
      }
      return;
    }

    if (!session) return;
    await createTransaction({
      ...payload,
      description: txDescription,
    });

    // Align selected month to the new transaction's month so the user sees it immediately
    if (/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
      const [yr, mo] = payload.date.split('-').map(Number);
      setSelectedMonth({ year: yr, month: mo - 1 });
    }

    await loadData();
  };

  const handleDeleteTransaction = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    if (isGuestMode && !session) {
      const next = transactions.filter((tx) => tx.id !== id);
      saveGuestTransactions(next);
      setTransactions(next);
      setSummary(computeGuestSummary(next));
      setCashFlow(computeGuestCashFlow(next));
      return;
    }

    if (!session) return;
    try {
      setDataError('');
      await deleteTransaction(id);
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete transaction';
      setDataError(message);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setIsGuestMode(false);
    setGuestModeActive(false);
    setShowAuthFromGuest(false);
    setHasLoadedOnce(false);
    setDataError('');
    setSyncNotice('');
  };

  // Category Manager handlers
  const handleAddCategory = async (
    name: string,
    type: TransactionType,
    color: string
  ): Promise<CategoryItem | null> => {
    if (session && !isGuestMode) {
      const saved = await createCategoryApi({ name, type, color });
      setCategories((prev) => {
        const next = prev.filter(
          (item) => !(item.type === saved.type && item.name.toLowerCase() === saved.name.toLowerCase())
        );
        return [...next, saved];
      });
      return saved;
    }

    const created = {
      id: `${type}-${Date.now()}`,
      name,
      type,
      color,
      is_active: true,
    };
    setCategories((prev) => [...prev, created]);
    return created;
  };

  const handleUpdateCategory = async (id: string, name: string, color: string): Promise<void> => {
    const existing = categories.find((cat) => cat.id === id);
    if (!existing) return;

    if (session && !isGuestMode && /^\d+$/.test(id)) {
      const saved = await updateCategoryApi(id, { name, color });
      setCategories((prev) => prev.map((cat) => (cat.id === id ? saved : cat)));
    } else {
      setCategories((prev) => prev.map((cat) => (cat.id === id ? { ...cat, name, color } : cat)));
    }

    if (existing.name.toLowerCase() !== name.toLowerCase()) {
      setBudgets((prev) =>
        prev.map((b) =>
          b.category.toLowerCase() === existing.name.toLowerCase()
            ? { ...b, category: name }
            : b
        )
      );
    }
  };

  const handleDeleteCategory = async (id: string): Promise<void> => {
    const existing = categories.find((cat) => cat.id === id);
    if (!existing) return;

    if (session && !isGuestMode && /^\d+$/.test(id)) {
      await deleteCategoryApi(id);
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
      return;
    }

    const hasUsage = transactions.some(
      (tx) => tx.type === existing.type && tx.category.toLowerCase() === existing.name.toLowerCase()
    );

    if (hasUsage) {
      setCategories((prev) => prev.map((cat) => (cat.id === id ? { ...cat, is_active: false } : cat)));
      return;
    }

    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  // Budget handlers
  const handleSaveBudget = async (category: string, target: number, existingId?: string) => {
    const previous = existingId ? budgets.find((b) => b.id === existingId) : undefined;

    if (existingId) {
      setBudgets((prev) =>
        prev.map((b) => (b.id === existingId ? { ...b, category, target } : b))
      );
    } else {
      setBudgets((prev) => {
        const match = prev.find((b) => b.category.toLowerCase() === category.toLowerCase());
        if (match) {
          return prev.map((b) => (b.id === match.id ? { ...b, target } : b));
        }
        return [...prev, { id: `budget-${Date.now()}`, category, target }];
      });
    }

    if (session && !isGuestMode) {
      if (existingId && previous && previous.category.toLowerCase() !== category.toLowerCase()) {
        await deleteBudgetApi(existingId);
      }

      const saved = await upsertBudgetApi(category, target);
      if (saved) {
        setBudgets((prev) => {
          if (existingId) {
            return prev.map((b) => (b.id === existingId ? saved : b));
          }
          return prev.map((b) =>
            b.category.toLowerCase() === saved.category.toLowerCase() ? saved : b
          );
        });
      }
    }
  };

  const handleDeleteBudget = async (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    if (session && !isGuestMode) {
      await deleteBudgetApi(id);
    }
  };

  const handleResetDemoData = async () => {
    if (isGuestMode && !session) {
      saveGuestTransactions([]);
      saveGuestBudgets([]);
      saveGuestCategories(DEFAULT_CATEGORIES);
      setTransactions([]);
      setBudgets([]);
      setCategories(DEFAULT_CATEGORIES);
      setSummary(computeGuestSummary([]));
      setCashFlow(computeGuestCashFlow([]));
      return;
    }

    const activeCategories = categories.filter((cat) => cat.is_active !== false);

    if (session && !isGuestMode) {
      await Promise.all(
        activeCategories
          .filter((cat) => /^\d+$/.test(cat.id))
          .map((cat) => deleteCategoryApi(cat.id))
      );

      await Promise.all(
        DEFAULT_ACTIVE_CATEGORIES.map((item) =>
          createCategoryApi({
            name: item.name,
            type: item.type,
            color: item.color,
          })
        )
      );
    }

    setCategories(DEFAULT_ACTIVE_CATEGORIES);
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

  // If not authenticated and either not in Guest Mode OR user clicked Log in / Sign up from Guest banner
  if (!session && (!isGuestMode || showAuthFromGuest)) {
    const guestPayload = getGuestSyncPayload();
    return (
      <div
        className={`min-h-screen flex items-center justify-center px-3 py-6 transition-colors duration-200 ${
          isDarkMode
            ? 'bg-[#121114] text-[#f5f5f4] selection:bg-blue-600 selection:text-white'
            : 'bg-[#F4F7FA] text-slate-900 selection:bg-blue-200 selection:text-slate-900'
        }`}
      >
        <AuthScreen
          isDarkMode={isDarkMode}
          onAuthSuccess={handleAuthSuccess}
          onContinueAsGuest={handleContinueAsGuest}
          hasGuestData={guestPayload.hasData}
        />
      </div>
    );
  }

  // Only show the full-screen loader on initial cold load for authenticated users
  if (session && isLoadingData && !hasLoadedOnce) {
    return renderLoadingCard(
      'Loading your dashboard...',
      'Preparing your financial overview...'
    );
  }

  const activeUser = session ? session.user : GUEST_USER;
  const activeGuestMode = !session && isGuestMode;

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
        userName={activeUser.username}
        isGuestMode={activeGuestMode}
        onRequestAuth={() => setShowAuthFromGuest(true)}
        onLogout={handleLogout}
      >
        {syncNotice && (
          <div
            className={`mb-3 sm:mb-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
              isDarkMode
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            <span>{syncNotice}</span>
            <button
              type="button"
              onClick={() => setSyncNotice('')}
              className="font-semibold hover:opacity-80 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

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
              {session && getGuestSyncPayload().hasData ? (
                <button
                  type="button"
                  onClick={handleRetryGuestSync}
                  className="font-semibold underline hover:opacity-80"
                >
                  Retry Sync
                </button>
              ) : (
                <button
                  type="button"
                  onClick={loadData}
                  className="font-semibold underline hover:opacity-80"
                >
                  Retry
                </button>
              )}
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
            user={activeUser}
            isGuestMode={activeGuestMode}
            categories={categories}
            isDarkMode={isDarkMode}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            onToggleTheme={() => setIsDarkMode((prev) => !prev)}
            onResetDemoData={handleResetDemoData}
            onRequestAuth={() => setShowAuthFromGuest(true)}
            onLogout={handleLogout}
          />
        )}
      </AppShell>

      <RecordTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransaction}
        onCreateCategory={handleAddCategory}
        isDarkMode={isDarkMode}
        categories={categories}
      />
    </>
  );
}

export default App;
