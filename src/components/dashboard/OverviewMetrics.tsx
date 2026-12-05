import React from 'react';
import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react';
import { formatMoney } from '../../utils/currency';

interface OverviewMetricsProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  isDarkMode: boolean;
}

export const OverviewMetrics: React.FC<OverviewMetricsProps> = ({
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  isDarkMode,
}) => {
  const cards = [
    {
      title: 'Total Balance',
      value: formatMoney(totalBalance),
      subtitle: 'All-time net balance',
      valueColor: isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900',
      icon: Wallet,
      iconBg: isDarkMode ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-50 text-[#2563EB]',
      isPrimary: true,
    },
    {
      title: 'Income',
      value: formatMoney(monthlyIncome),
      subtitle: 'Selected month inflows',
      valueColor: isDarkMode ? 'text-emerald-400' : 'text-emerald-600',
      icon: ArrowUpRight,
      iconBg: isDarkMode ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600',
      isPrimary: false,
    },
    {
      title: 'Expenses',
      value: formatMoney(monthlyExpenses),
      subtitle: 'Selected month outflows',
      valueColor: isDarkMode ? 'text-blue-300' : 'text-[#2563EB]',
      icon: ArrowDownRight,
      iconBg: isDarkMode ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-[#2563EB]',
      isPrimary: false,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={`rounded-2xl border p-3.5 sm:p-5 shadow-soft transition-colors ${
              card.isPrimary ? 'col-span-2 sm:col-span-1' : 'col-span-1'
            } ${
              isDarkMode
                ? 'bg-[#1a181c] border-white/[0.08]'
                : 'bg-[#FFFFFF] border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className={`text-[11px] sm:text-xs font-medium uppercase tracking-wider ${
                    isDarkMode ? 'text-stone-400' : 'text-slate-500'
                  }`}
                >
                  {card.title}
                </p>
                <div
                  className={`mt-1.5 sm:mt-2 font-bold tracking-tight truncate ${
                    card.isPrimary
                      ? 'text-2xl sm:text-3xl'
                      : 'text-lg sm:text-2xl lg:text-3xl'
                  } ${card.valueColor}`}
                >
                  {card.value}
                </div>
              </div>
              <div
                className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <p
              className={`mt-1.5 sm:mt-2 text-[11px] sm:text-xs truncate ${
                isDarkMode ? 'text-stone-400' : 'text-slate-500'
              }`}
            >
              {card.subtitle}
            </p>
          </div>
        );
      })}
    </div>
  );
};
