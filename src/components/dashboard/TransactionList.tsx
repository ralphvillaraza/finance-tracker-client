import React, { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { CategoryItem, Transaction, TransactionType } from '../../types';
import { formatMoney } from '../../utils/currency';
import { formatReadableDate, getCategoryColor } from '../../utils/finance';

interface TransactionListProps {
  transactions: Transaction[];
  categories: CategoryItem[];
  onDeleteTransaction: (id: number) => void;
  onViewAll: () => void;
  isDarkMode: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  onDeleteTransaction,
  onViewAll,
  isDarkMode,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');

  const filtered = transactions
    .filter((t) => selectedType === 'all' || t.type === selectedType)
    .slice(0, 6);

  return (
    <div
      className={`rounded-2xl border shadow-soft flex flex-col p-3.5 sm:p-6 ${
        isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      {/* Header & All/Expenses/Income Tabs */}
      <div
        className={`mb-3 sm:mb-4 flex flex-col gap-2.5 pb-3 sm:flex-row sm:items-center sm:justify-between ${
          isDarkMode ? 'border-b border-white/[0.06]' : 'border-b border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-sm sm:text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
              Recent Transactions
            </h2>
            <p className={`mt-0.5 text-[11px] sm:text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              Latest activity for the selected month
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className={`sm:hidden inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
              isDarkMode
                ? 'text-blue-400 hover:text-blue-300'
                : 'text-[#2563EB] hover:text-blue-700'
            }`}
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* All / Expenses / Income tabs */}
          <div
            className={`inline-flex p-1 rounded-xl text-xs font-medium ${
              isDarkMode ? 'bg-white/[0.05]' : 'bg-[#F4F7FA]'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedType === 'all'
                  ? isDarkMode
                    ? 'bg-white/[0.12] text-[#f5f5f4]'
                    : 'bg-white text-slate-900 shadow-sm'
                  : isDarkMode
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('expense')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedType === 'expense'
                  ? isDarkMode
                    ? 'bg-blue-500/20 text-blue-300 font-semibold'
                    : 'bg-blue-50 text-[#2563EB] font-semibold'
                  : isDarkMode
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Expenses
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('income')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedType === 'income'
                  ? isDarkMode
                    ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                    : 'bg-emerald-50 text-emerald-700 font-semibold'
                  : isDarkMode
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Income
            </button>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
              isDarkMode
                ? 'text-blue-400 hover:text-blue-300'
                : 'text-[#2563EB] hover:text-blue-700'
            }`}
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Rows */}
      <div className="space-y-1.5">
        {filtered.length === 0 ? (
          <div className={`text-center py-8 text-xs ${isDarkMode ? 'text-stone-500' : 'text-slate-500'}`}>
            No transactions match this filter for the selected month.
          </div>
        ) : (
          filtered.map((t, index) => {
            const isIncome = t.type === 'income';
            const dotColor = getCategoryColor(t.category, categories, index);
            const title = t.description?.trim() || t.category;

            return (
              <div
                key={t.id}
                className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors border border-transparent ${
                  isDarkMode
                    ? 'hover:bg-white/[0.04] hover:border-white/[0.05]'
                    : 'hover:bg-[#F4F7FA] hover:border-slate-200/70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium truncate ${
                        isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
                      }`}
                    >
                      {title}
                    </div>
                    <div
                      className={`text-xs flex items-center gap-1.5 mt-0.5 ${
                        isDarkMode ? 'text-stone-400' : 'text-slate-500'
                      }`}
                    >
                      <span>{t.category}</span>
                      <span className={isDarkMode ? 'text-stone-600' : 'text-slate-300'}>&bull;</span>
                      <span>{formatReadableDate(t.date)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-semibold tracking-tight ${
                      isIncome
                        ? isDarkMode
                          ? 'text-emerald-400'
                          : 'text-emerald-600'
                        : isDarkMode
                          ? 'text-blue-300'
                          : 'text-slate-900'
                    }`}
                  >
                    {formatMoney(t.amount, { showSign: true, type: t.type })}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(t.id)}
                    title="Delete record"
                    aria-label="Delete record"
                    className={`opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 transition-all rounded-lg ${
                      isDarkMode
                        ? 'text-stone-500 hover:text-rose-400 hover:bg-white/[0.06]'
                        : 'text-slate-400 hover:text-rose-600 hover:bg-white'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
