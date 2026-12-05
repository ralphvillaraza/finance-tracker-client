import React, { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CategoryItem, Transaction } from '../../types';
import { formatMoney } from '../../utils/currency';
import { getCategoryColor } from '../../utils/finance';

interface CategorySpendingChartProps {
  transactions: Transaction[];
  categories: CategoryItem[];
  isDarkMode: boolean;
}

interface CategoryDatum {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

export const CategorySpendingChart: React.FC<CategorySpendingChartProps> = ({
  transactions,
  categories,
  isDarkMode,
}) => {
  const { breakdown, totalSpent } = useMemo(() => {
    const totals = new Map<string, number>();

    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      totals.set(tx.category, (totals.get(tx.category) || 0) + Number(tx.amount));
    }

    const total = Array.from(totals.values()).reduce((sum, val) => sum + val, 0);

    const items: CategoryDatum[] = Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], index) => ({
        name,
        value: parseFloat(value.toFixed(2)),
        percentage: total > 0 ? Math.round((value / total) * 100) : 0,
        color: getCategoryColor(name, categories, index),
      }));

    return { breakdown: items, totalSpent: total };
  }, [transactions, categories]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0].payload as CategoryDatum;
    return (
      <div
        className={`rounded-xl border p-3 text-xs shadow-modal ${
          isDarkMode
            ? 'bg-[#232026] text-[#f5f5f4] border-white/[0.08]'
            : 'bg-white text-slate-900 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.name}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-4">
          <span className={isDarkMode ? 'text-stone-400' : 'text-slate-500'}>
            {item.percentage}%
          </span>
          <span className="font-bold">{formatMoney(item.value)}</span>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft flex flex-col justify-between h-full ${
        isDarkMode ? 'bg-[#1a181c] border-white/[0.08]' : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      <div
        className={`mb-3 sm:mb-4 pb-2.5 sm:pb-3 border-b ${
          isDarkMode ? 'border-white/[0.06]' : 'border-slate-200'
        }`}
      >
        <h2 className={`text-sm sm:text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
          Category Spending
        </h2>
        <p className={`mt-0.5 text-[11px] sm:text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
          Expense distribution for selected month
        </p>
      </div>

      {breakdown.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12 text-center">
          <div
            className={`h-20 w-20 sm:h-24 sm:w-24 rounded-full border-8 flex items-center justify-center text-xs font-medium ${
              isDarkMode ? 'border-white/[0.06] text-stone-500' : 'border-slate-100 text-slate-400'
            }`}
          >
            {formatMoney(0, { compact: true })}
          </div>
          <p className={`mt-3 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
            No expenses recorded for this month.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-12 items-center gap-2 sm:gap-4 flex-1">
          <div className="col-span-5 sm:col-span-6 relative h-36 sm:h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="88%"
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {breakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label inside donut */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-1">
              <span className={`text-[9px] sm:text-[11px] font-medium ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                Total Spent
              </span>
              <span className={`text-xs sm:text-sm font-bold tracking-tight ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
                {formatMoney(totalSpent, { compact: true })}
              </span>
            </div>
          </div>

          <div className="col-span-7 sm:col-span-6 space-y-2 max-h-40 sm:max-h-56 overflow-y-auto pr-0.5">
            {breakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span
                    className={`truncate font-medium ${
                      isDarkMode ? 'text-stone-200' : 'text-slate-700'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={isDarkMode ? 'text-stone-400' : 'text-slate-400'}>
                    {item.percentage}%
                  </span>
                  <span className={`font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
                    {formatMoney(item.value)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
