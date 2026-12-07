import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CategoryItem,
  MonthSelection,
  Transaction,
  TransactionType,
} from '../types';
import { formatMoney } from '../utils/currency';
import {
  formatReadableDate,
  getCategoryColor,
  getMonthLabel,
} from '../utils/finance';

interface TransactionsPageProps {
  transactions: Transaction[];
  selectedMonth: MonthSelection;
  categories: CategoryItem[];
  isDarkMode: boolean;
  onOpenAddModal: () => void;
  onDeleteTransaction: (id: number) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  transactions,
  selectedMonth,
  categories,
  isDarkMode,
  onOpenAddModal,
  onDeleteTransaction,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const availableCategories = useMemo(() => {
    const names = new Set<string>();
    transactions.forEach((t) => names.add(t.category));
    return ['All', ...Array.from(names).sort()];
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      const title = t.description?.toLowerCase() || t.category.toLowerCase();
      if (selectedType !== 'all' && t.type !== selectedType) return false;
      if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
      if (
        q &&
        !title.includes(q) &&
        !t.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedType, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedType, selectedCategory, searchQuery, selectedMonth, pageSize]);

  useEffect(() => {
    if (selectedCategory !== 'All' && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [availableCategories, selectedCategory]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
    return Array.from({ length: 5 }, (_, i) => start + i);
  }, [totalPages, currentPage]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const startIndex = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filtered.length);

  return (
    <div
      className={`rounded-2xl border shadow-soft overflow-hidden ${
        isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      {/* Header & Controls */}
      <div
        className={`p-3.5 sm:p-6 border-b space-y-3 sm:space-y-4 ${
          isDarkMode ? 'border-white/[0.06]' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className={`text-base sm:text-lg font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
              Transaction Ledger
            </h2>
            <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} in{' '}
              {getMonthLabel(selectedMonth)}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Search + Filter Tabs + Category Select */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* All / Expenses / Income filter tabs */}
          <div
            className={`inline-flex p-1 rounded-xl text-xs font-medium self-start ${
              isDarkMode ? 'bg-white/[0.05]' : 'bg-[#F4F7FA]'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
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
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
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
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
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

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isDarkMode ? 'text-stone-400' : 'text-slate-400'
                }`}
              />
              <input
                type="text"
                placeholder="Search description or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full text-xs pl-9 pr-3 py-2 rounded-xl border focus:border-[#2563EB] focus:outline-none transition-all ${
                  isDarkMode
                    ? 'bg-white/[0.04] text-[#f5f5f4] placeholder-stone-500 border-white/[0.08]'
                    : 'bg-[#F4F7FA] text-slate-900 placeholder-slate-400 border-slate-200 focus:bg-white'
                }`}
              />
            </div>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className={`text-xs px-3 py-2 rounded-xl border focus:border-[#2563EB] focus:outline-none transition-all ${
                isDarkMode
                  ? 'bg-[#232026] text-[#f5f5f4] border-white/[0.08]'
                  : 'bg-[#F4F7FA] text-slate-700 border-slate-200 focus:bg-white'
              }`}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Compact Card Ledger (no horizontal table scroll on phones) */}
      <div
        className={`md:hidden divide-y ${
          isDarkMode ? 'divide-white/[0.06]' : 'divide-slate-100'
        }`}
      >
        {paginatedRows.length === 0 ? (
          <div
            className={`py-10 px-4 text-center text-xs ${
              isDarkMode ? 'text-stone-400' : 'text-slate-500'
            }`}
          >
            No transactions found for {getMonthLabel(selectedMonth)}.
          </div>
        ) : (
          paginatedRows.map((tx, idx) => {
            const isIncome = tx.type === 'income';
            const catColor = getCategoryColor(tx.category, categories, idx);
            const title = tx.description?.trim() || tx.category;

            return (
              <div key={tx.id} className="flex items-center justify-between gap-2.5 px-3.5 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isIncome
                        ? isDarkMode
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-emerald-50 text-emerald-600'
                        : isDarkMode
                          ? 'bg-blue-500/15 text-blue-300'
                          : 'bg-blue-50 text-[#2563EB]'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownLeft className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div
                      className={`truncate text-xs font-semibold ${
                        isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
                      }`}
                    >
                      {title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${
                          isDarkMode
                            ? 'border-white/[0.08] bg-white/[0.04] text-stone-300'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: catColor }}
                        />
                        {tx.category}
                      </span>
                      <span className={isDarkMode ? 'text-stone-500' : 'text-slate-400'}>
                        {formatReadableDate(tx.date)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="text-right">
                    <div
                      className={`text-xs font-bold ${
                        isIncome
                          ? isDarkMode
                            ? 'text-emerald-400'
                            : 'text-emerald-600'
                          : isDarkMode
                            ? 'text-blue-300'
                            : 'text-slate-900'
                      }`}
                    >
                      {formatMoney(tx.amount, { showSign: true, type: tx.type })}
                    </div>
                    <span
                      className={`mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        isIncome
                          ? isDarkMode
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-emerald-50 text-emerald-700'
                          : isDarkMode
                            ? 'bg-blue-500/15 text-blue-300'
                            : 'bg-blue-50 text-[#2563EB]'
                      }`}
                    >
                      {isIncome ? 'Credited' : 'Cleared'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    title="Delete transaction"
                    aria-label="Delete transaction"
                    className={`p-1.5 rounded-lg transition-colors ${
                      isDarkMode
                        ? 'text-stone-400 hover:bg-white/[0.08] hover:text-rose-400'
                        : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Full-Width Data Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr
              className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                isDarkMode
                  ? 'border-white/[0.06] bg-white/[0.02] text-stone-400'
                  : 'border-slate-200 bg-[#F4F7FA]/70 text-slate-500'
              }`}
            >
              <th className="py-3.5 pl-6 pr-3">Description</th>
              <th className="px-3 py-3.5">Category</th>
              <th className="px-3 py-3.5">Date</th>
              <th className="px-3 py-3.5">Status</th>
              <th className="px-3 py-3.5 text-right">Amount</th>
              <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            className={`divide-y text-sm ${
              isDarkMode ? 'divide-white/[0.06]' : 'divide-slate-100'
            }`}
          >
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className={`py-14 text-center text-sm ${
                    isDarkMode ? 'text-stone-400' : 'text-slate-500'
                  }`}
                >
                  No transactions found for {getMonthLabel(selectedMonth)}.
                </td>
              </tr>
            ) : (
              paginatedRows.map((tx, idx) => {
                const isIncome = tx.type === 'income';
                const catColor = getCategoryColor(tx.category, categories, idx);
                const title = tx.description?.trim() || tx.category;

                return (
                  <tr
                    key={tx.id}
                    className={`transition-colors ${
                      isDarkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-[#F4F7FA]/60'
                    }`}
                  >
                    {/* Description */}
                    <td className="py-3.5 pl-6 pr-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isIncome
                              ? isDarkMode
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-emerald-50 text-emerald-600'
                              : isDarkMode
                                ? 'bg-blue-500/15 text-blue-300'
                                : 'bg-blue-50 text-[#2563EB]'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4" />
                          )}
                        </div>
                        <span
                          className={`font-medium ${
                            isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
                          }`}
                        >
                          {title}
                        </span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          isDarkMode
                            ? 'border-white/[0.08] bg-white/[0.04] text-stone-200'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: catColor }}
                        />
                        {tx.category}
                      </span>
                    </td>

                    {/* Date */}
                    <td
                      className={`px-3 py-3.5 whitespace-nowrap text-xs ${
                        isDarkMode ? 'text-stone-400' : 'text-slate-500'
                      }`}
                    >
                      {formatReadableDate(tx.date)}
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isIncome
                            ? isDarkMode
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-emerald-50 text-emerald-700'
                            : isDarkMode
                              ? 'bg-blue-500/15 text-blue-300'
                              : 'bg-blue-50 text-[#2563EB]'
                        }`}
                      >
                        {isIncome ? 'Credited' : 'Cleared'}
                      </span>
                    </td>

                    {/* Amount */}
                    <td
                      className={`px-3 py-3.5 whitespace-nowrap text-right font-semibold ${
                        isIncome
                          ? isDarkMode
                            ? 'text-emerald-400'
                            : 'text-emerald-600'
                          : isDarkMode
                            ? 'text-blue-300'
                            : 'text-slate-900'
                      }`}
                    >
                      {formatMoney(tx.amount, {
                        showSign: true,
                        type: tx.type,
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        title="Delete transaction"
                        aria-label="Delete transaction"
                        className={`inline-flex items-center justify-center rounded-lg p-1.5 transition-colors ${
                          isDarkMode
                            ? 'text-stone-400 hover:bg-white/[0.08] hover:text-rose-400'
                            : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div
        className={`flex flex-col gap-3 px-3.5 py-3 sm:px-5 sm:py-4 sm:flex-row sm:items-center sm:justify-between border-t text-xs ${
          isDarkMode
            ? 'border-white/[0.06] text-stone-400'
            : 'border-slate-200 text-slate-500'
        }`}
      >
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-700'}>{startIndex}</strong>–
            <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-700'}>{endIndex}</strong> of{' '}
            <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-700'}>{filtered.length}</strong>
          </span>

          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Rows per page"
            className={`rounded-lg border px-2 py-1 text-xs focus:outline-none ${
              isDarkMode
                ? 'bg-[#232026] border-white/[0.08] text-stone-200'
                : 'bg-[#F4F7FA] border-slate-200 text-slate-700'
            }`}
          >
            <option value={8}>8 / page</option>
            <option value={15}>15 / page</option>
            <option value={25}>25 / page</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              isDarkMode
                ? 'border-white/[0.08] hover:bg-white/[0.06] text-stone-200'
                : 'border-slate-200 hover:bg-[#F4F7FA] text-slate-700'
            }`}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {visiblePageNumbers.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`h-8 min-w-[32px] rounded-lg px-2 font-semibold transition-colors ${
                pageNum === currentPage
                  ? 'bg-[#2563EB] text-white'
                  : isDarkMode
                    ? 'text-stone-400 hover:bg-white/[0.06] hover:text-stone-200'
                    : 'text-slate-600 hover:bg-[#F4F7FA]'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              isDarkMode
                ? 'border-white/[0.08] hover:bg-white/[0.06] text-stone-200'
                : 'border-slate-200 hover:bg-[#F4F7FA] text-slate-700'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
