import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  BudgetItem,
  CategoryItem,
  MonthSelection,
  Transaction,
} from '../types';
import { formatMoney } from '../utils/currency';
import { getCategoryColor, getMonthLabel } from '../utils/finance';
import { BudgetModal } from '../components/modals/BudgetModal';

interface BudgetsPageProps {
  budgets: BudgetItem[];
  monthTransactions: Transaction[];
  selectedMonth: MonthSelection;
  categories: CategoryItem[];
  isDarkMode: boolean;
  onSaveBudget: (category: string, target: number, existingId?: string) => void;
  onDeleteBudget: (id: string) => void;
}

function getProgressAppearance(percent: number, isDarkMode: boolean) {
  if (percent >= 100) {
    return {
      barClass: 'bg-rose-500',
      badgeClass: isDarkMode
        ? 'bg-rose-500/15 text-rose-400'
        : 'bg-rose-50 text-rose-700',
      statusText: 'Over budget',
    };
  }
  if (percent >= 75) {
    return {
      barClass: 'bg-amber-500',
      badgeClass: isDarkMode
        ? 'bg-amber-500/15 text-amber-300'
        : 'bg-amber-50 text-amber-700',
      statusText: 'Approaching limit',
    };
  }
  return {
    barClass: 'bg-emerald-500',
    badgeClass: isDarkMode
      ? 'bg-emerald-500/15 text-emerald-400'
      : 'bg-emerald-50 text-emerald-700',
    statusText: 'On track',
  };
}

export const BudgetsPage: React.FC<BudgetsPageProps> = ({
  budgets,
  monthTransactions,
  selectedMonth,
  categories,
  isDarkMode,
  onSaveBudget,
  onDeleteBudget,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of monthTransactions) {
      if (tx.type !== 'expense') continue;
      const key = tx.category.toLowerCase();
      map.set(key, (map.get(key) || 0) + Number(tx.amount));
    }
    return map;
  }, [monthTransactions]);

  const totals = useMemo(() => {
    const totalTarget = budgets.reduce((sum, b) => sum + b.target, 0);
    const totalSpent = budgets.reduce(
      (sum, b) => sum + (spentByCategory.get(b.category.toLowerCase()) || 0),
      0
    );
    return {
      totalTarget,
      totalSpent,
      remaining: totalTarget - totalSpent,
    };
  }, [budgets, spentByCategory]);

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (budget: BudgetItem) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Header & Monthly Summary Card */}
      <div
        className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between ${
          isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
        }`}
      >
        <div>
          <h2 className={`text-lg font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
            Monthly Budgets — {getMonthLabel(selectedMonth)}
          </h2>
          <p className={`mt-1 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
            Spent{' '}
            <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-800'}>
              {formatMoney(totals.totalSpent)}
            </strong>{' '}
            of{' '}
            <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-800'}>
              {formatMoney(totals.totalTarget)}
            </strong>{' '}
            budgeted across {budgets.length} {budgets.length === 1 ? 'category' : 'categories'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Set New Budget</span>
        </button>
      </div>

      {/* Category Budget Cards */}
      {budgets.length === 0 ? (
        <div
          className={`rounded-2xl border p-12 text-center shadow-soft ${
            isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
          }`}
        >
          <p className={`text-sm font-medium ${isDarkMode ? 'text-stone-300' : 'text-slate-700'}`}>
            No monthly budgets configured yet.
          </p>
          <p className={`mt-1 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
            Click "Set New Budget" to set a spending target for any expense category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((budget, index) => {
            const spent = spentByCategory.get(budget.category.toLowerCase()) || 0;
            const rawPercent = budget.target > 0 ? (spent / budget.target) * 100 : 0;
            const clampedPercent = Math.min(100, Math.round(rawPercent));
            const displayPercent = Math.round(rawPercent);
            const remaining = budget.target - spent;
            const catColor = getCategoryColor(budget.category, categories, index);
            const appearance = getProgressAppearance(rawPercent, isDarkMode);

            return (
              <div
                key={budget.id}
                className={`rounded-2xl border p-3.5 sm:p-5 shadow-soft flex flex-col justify-between transition-colors ${
                  isDarkMode
                    ? 'bg-[#1a181c] border-white/[0.08]'
                    : 'bg-[#FFFFFF] border-slate-200'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: catColor }}
                      />
                      <h3
                        className={`truncate text-sm font-semibold ${
                          isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
                        }`}
                      >
                        {budget.category}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(budget)}
                        title="Edit budget"
                        aria-label={`Edit ${budget.category} budget`}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isDarkMode
                            ? 'text-stone-400 hover:bg-white/[0.06] hover:text-white'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(budget.id)}
                        title="Delete budget"
                        aria-label={`Delete ${budget.category} budget`}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isDarkMode
                            ? 'text-stone-400 hover:bg-white/[0.06] hover:text-rose-400'
                            : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Spent vs Target */}
                  <div className="mt-4 flex items-baseline justify-between gap-2">
                    <div>
                      <span
                        className={`text-xl font-bold tracking-tight ${
                          isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
                        }`}
                      >
                        {formatMoney(spent)}
                      </span>
                      <span
                        className={`ml-1.5 text-xs ${
                          isDarkMode ? 'text-stone-400' : 'text-slate-500'
                        }`}
                      >
                        / {formatMoney(budget.target)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${appearance.badgeClass}`}
                    >
                      {displayPercent}% &bull; {appearance.statusText}
                    </span>
                  </div>

                  {/* Progress Bar (green -> amber -> red) */}
                  <div
                    className={`mt-3 h-2.5 w-full overflow-hidden rounded-full ${
                      isDarkMode ? 'bg-white/[0.08]' : 'bg-slate-100'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${appearance.barClass}`}
                      style={{ width: `${clampedPercent}%` }}
                    />
                  </div>
                </div>

                {/* Remaining / Over footer */}
                <div
                  className={`mt-3 pt-3 flex items-center justify-between text-xs border-t ${
                    isDarkMode
                      ? 'border-white/[0.06] text-stone-400'
                      : 'border-slate-100 text-slate-500'
                  }`}
                >
                  <span>{remaining >= 0 ? 'Remaining' : 'Over limit by'}</span>
                  <span
                    className={`font-semibold ${
                      remaining >= 0
                        ? isDarkMode
                          ? 'text-emerald-400'
                          : 'text-emerald-600'
                        : 'text-rose-500'
                    }`}
                  >
                    {formatMoney(Math.abs(remaining))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveBudget}
        categories={categories}
        existingBudgets={budgets}
        editingBudget={editingBudget}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};
