import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MonthSelection } from '../../types';
import { getMonthLabel } from '../../utils/finance';

interface MonthSwitcherPillProps {
  selectedMonth: MonthSelection;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetCurrentMonth: () => void;
  isDarkMode: boolean;
  variant?: 'topbar' | 'floating';
}

export const MonthSwitcherPill: React.FC<MonthSwitcherPillProps> = ({
  selectedMonth,
  onPrevMonth,
  onNextMonth,
  onResetCurrentMonth,
  isDarkMode,
  variant = 'topbar',
}) => {
  const monthLabel = getMonthLabel(selectedMonth);

  const surfaceClass =
    variant === 'floating'
      ? isDarkMode
        ? 'border-white/[0.08] bg-[#1a181c] shadow-soft'
        : 'border-slate-200 bg-[#FFFFFF] shadow-soft'
      : isDarkMode
        ? 'border-white/[0.08] bg-white/[0.04]'
        : 'border-slate-200 bg-[#F4F7FA]';

  return (
    <div
      className={`inline-flex items-center rounded-full border p-0.5 transition-colors ${surfaceClass}`}
    >
      <button
        type="button"
        onClick={onPrevMonth}
        aria-label="Previous month"
        title="Previous month"
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
          isDarkMode
            ? 'text-stone-300 hover:bg-white/[0.08] hover:text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={onResetCurrentMonth}
        title="Jump to current month"
        className={`px-3 py-1 text-xs font-semibold whitespace-nowrap rounded-full transition-colors ${
          isDarkMode
            ? 'text-[#f5f5f4] hover:bg-white/[0.06]'
            : 'text-slate-800 hover:bg-slate-100/70'
        }`}
      >
        {monthLabel}
      </button>

      <button
        type="button"
        onClick={onNextMonth}
        aria-label="Next month"
        title="Next month"
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
          isDarkMode
            ? 'text-stone-300 hover:bg-white/[0.08] hover:text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};
