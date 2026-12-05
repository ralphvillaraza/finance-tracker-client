import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CashFlowPoint } from '../../types';
import { formatMoney } from '../../utils/currency';

interface CashFlowAnalyticsProps {
  data: CashFlowPoint[];
  isDarkMode: boolean;
}

export const CashFlowAnalytics: React.FC<CashFlowAnalyticsProps> = ({
  data,
  isDarkMode,
}) => {
  const formatYAxis = (val: number) => {
    return formatMoney(val, { compact: true });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const income = payload.find((p: any) => p.dataKey === 'income')?.value || 0;
      const expenses = payload.find((p: any) => p.dataKey === 'expenses')?.value || 0;
      const diff = income - expenses;

      return (
        <div
          className={`p-3 rounded-xl shadow-modal text-xs border min-w-[165px] ${
            isDarkMode
              ? 'bg-[#232026] text-[#f5f5f4] border-white/[0.08]'
              : 'bg-white text-slate-900 border-slate-200'
          }`}
        >
          <p
            className={`text-[11px] font-semibold mb-1.5 pb-1 ${
              isDarkMode
                ? 'text-stone-400 border-b border-white/[0.06]'
                : 'text-slate-500 border-b border-slate-200'
            }`}
          >
            {label}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-3">
              <span className={isDarkMode ? 'text-stone-300' : 'text-slate-600'}>Income:</span>
              <span className={isDarkMode ? 'font-semibold text-emerald-400' : 'font-semibold text-emerald-600'}>
                {formatMoney(income)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className={isDarkMode ? 'text-stone-300' : 'text-slate-600'}>Expenses:</span>
              <span className={isDarkMode ? 'font-semibold text-blue-300' : 'font-semibold text-[#2563EB]'}>
                {formatMoney(expenses)}
              </span>
            </div>
            <div
              className={`pt-1 flex items-center justify-between gap-3 text-[11px] ${
                isDarkMode ? 'border-t border-white/[0.06]' : 'border-t border-slate-200'
              }`}
            >
              <span className={isDarkMode ? 'text-stone-400' : 'text-slate-500'}>Net:</span>
              <span
                className={`font-semibold ${
                  diff >= 0
                    ? isDarkMode
                      ? 'text-emerald-400'
                      : 'text-emerald-600'
                    : isDarkMode
                      ? 'text-blue-300'
                      : 'text-[#2563EB]'
                }`}
              >
                {diff >= 0
                  ? `+${formatMoney(diff)}`
                  : `-${formatMoney(Math.abs(diff))}`}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={`rounded-2xl border shadow-soft p-3.5 sm:p-6 h-full flex flex-col justify-between ${
        isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      {/* Header */}
      <div
        className={`mb-3 sm:mb-4 flex items-start justify-between gap-2 pb-2.5 sm:pb-3 ${
          isDarkMode ? 'border-b border-white/[0.06]' : 'border-b border-slate-200'
        }`}
      >
        <div className="min-w-0">
          <h2 className={`text-sm sm:text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
            Income vs. Expenses
          </h2>
          <p className={`mt-0.5 text-[11px] sm:text-xs truncate ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
            Monthly comparison across recent months
          </p>
        </div>

        {/* Legend */}
        <div className="flex shrink-0 items-center gap-2.5 text-[11px] sm:text-xs font-medium pt-0.5">
          <div className={`flex items-center gap-1 ${isDarkMode ? 'text-stone-300' : 'text-slate-600'}`}>
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500" />
            <span>Income</span>
          </div>
          <div className={`flex items-center gap-1 ${isDarkMode ? 'text-stone-300' : 'text-slate-600'}`}>
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#2563EB]" />
            <span>Expenses</span>
          </div>
        </div>
      </div>

      {/* Bar Chart Canvas */}
      {data.length === 0 ? (
        <div
          className={`flex h-48 sm:h-64 items-center justify-center text-xs ${
            isDarkMode ? 'text-stone-400' : 'text-slate-500'
          }`}
        >
          No monthly cash flow data available yet.
        </div>
      ) : (
        <div className="w-full h-48 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={6}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)'}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDarkMode ? '#a8a29e' : '#64748b', fontSize: 11 }}
                dy={8}
              />

              <YAxis
                width={46}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
                tick={{ fill: isDarkMode ? '#a8a29e' : '#64748b', fontSize: 11 }}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  fill: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(37,99,235,0.05)',
                }}
              />

              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
