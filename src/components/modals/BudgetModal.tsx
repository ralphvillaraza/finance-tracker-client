import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { BudgetItem, CategoryItem } from '../../types';
import { CURRENCY_SYMBOL } from '../../utils/currency';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: string, target: number, existingId?: string) => void;
  categories: CategoryItem[];
  existingBudgets: BudgetItem[];
  editingBudget: BudgetItem | null;
  isDarkMode: boolean;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  existingBudgets,
  editingBudget,
  isDarkMode,
}) => {
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense').map((c) => c.name),
    [categories]
  );

  const [category, setCategory] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (editingBudget) {
      setCategory(editingBudget.category);
      setTargetInput(editingBudget.target.toFixed(2));
    } else {
      const unused = expenseCategories.find(
        (cat) => !existingBudgets.some((b) => b.category.toLowerCase() === cat.toLowerCase())
      );
      setCategory(unused || expenseCategories[0] || 'Other');
      setTargetInput('');
    }
  }, [isOpen, editingBudget, expenseCategories, existingBudgets]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsed = parseFloat(targetInput);
    if (isNaN(parsed) || parsed <= 0) {
      setErrorMsg('Please enter a valid positive budget target.');
      return;
    }

    if (!category.trim()) {
      setErrorMsg('Please choose a category.');
      return;
    }

    onSave(category.trim(), parseFloat(parsed.toFixed(2)), editingBudget?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div
        className={`rounded-2xl p-6 max-w-md w-full shadow-modal border relative animate-pop ${
          isDarkMode
            ? 'bg-[#1a181c] border-white/[0.08] text-[#f5f5f4]'
            : 'bg-[#FFFFFF] border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between pb-4 ${
            isDarkMode ? 'border-b border-white/[0.06]' : 'border-b border-slate-200'
          }`}
        >
          <h3 className="text-base font-semibold">
            {editingBudget ? 'Edit Monthly Budget' : 'Set New Budget'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors ${
              isDarkMode
                ? 'text-stone-400 hover:text-white hover:bg-white/[0.06]'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div
            className={`mt-3.5 p-2.5 text-xs rounded-xl ${
              isDarkMode
                ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                : 'bg-rose-50 border border-rose-200 text-rose-700'
            }`}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDarkMode ? 'text-stone-400' : 'text-slate-500'
              }`}
            >
              Expense Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={Boolean(editingBudget)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium focus:border-[#2563EB] focus:outline-none disabled:opacity-60 ${
                isDarkMode
                  ? 'bg-[#232026] border-white/[0.08] text-[#f5f5f4]'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              {expenseCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDarkMode ? 'text-stone-400' : 'text-slate-500'
              }`}
            >
              Monthly Target ({CURRENCY_SYMBOL} PHP)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border focus:border-[#2563EB] focus:outline-none text-lg font-bold transition-all ${
                isDarkMode
                  ? 'bg-white/[0.04] border-white/[0.08] text-[#f5f5f4] placeholder-stone-600'
                  : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          <div
            className={`pt-3 flex items-center justify-end gap-2 ${
              isDarkMode ? 'border-t border-white/[0.06]' : 'border-t border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                isDarkMode ? 'text-stone-400 hover:text-stone-200' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded-xl transition-all"
            >
              {editingBudget ? 'Update Budget' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
