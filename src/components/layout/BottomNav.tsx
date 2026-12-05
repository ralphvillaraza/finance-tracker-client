import React from 'react';
import { Plus } from 'lucide-react';
import { AppRoute } from '../../types';
import { NAV_ITEMS } from './navItems';

interface BottomNavProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenAddModal: () => void;
  isDarkMode: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeRoute,
  onNavigate,
  onOpenAddModal,
  isDarkMode,
}) => {
  const leftItems = NAV_ITEMS.slice(0, 2);
  const rightItems = NAV_ITEMS.slice(2, 4);

  const renderNavButton = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const isActive = activeRoute === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors ${
          isActive
            ? isDarkMode
              ? 'text-blue-400 font-semibold'
              : 'text-[#2563EB] font-semibold'
            : isDarkMode
              ? 'text-stone-400 hover:text-stone-200'
              : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Icon className="h-5 w-5" />
        <span>{item.mobileLabel}</span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 border-t transition-colors pb-[env(safe-area-inset-bottom)] ${
        isDarkMode
          ? 'bg-[#1a181c] border-white/[0.08]'
          : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      <div className="relative flex h-16 items-center justify-around px-1">
        {leftItems.map(renderNavButton)}

        {/* Center raised "+" action button */}
        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={onOpenAddModal}
            aria-label="Add Transaction"
            title="Add Transaction"
            className={`flex h-[52px] w-[52px] -mt-6 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-lg shadow-blue-600/30 ring-4 transition-transform hover:bg-blue-700 active:scale-95 ${
              isDarkMode ? 'ring-[#1a181c]' : 'ring-white'
            }`}
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </button>
        </div>

        {rightItems.map(renderNavButton)}
      </div>
    </nav>
  );
};
