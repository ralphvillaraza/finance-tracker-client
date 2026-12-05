import React from 'react';
import { Plus } from 'lucide-react';
import { AppRoute } from '../../types';
import { NAV_ITEMS } from './navItems';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenAddModal: () => void;
  isCollapsed: boolean;
  isDarkMode: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  onOpenAddModal,
  isCollapsed,
  isDarkMode,
}) => {
  return (
    <aside
      className={`hidden md:block fixed top-16 left-0 bottom-0 z-30 border-r transition-all duration-200 ease-in-out ${
        isCollapsed ? 'w-[72px]' : 'w-60'
      } ${
        isDarkMode
          ? 'bg-[#1a181c] border-white/[0.08]'
          : 'bg-[#FFFFFF] border-slate-200'
      }`}
    >
      <div className="flex h-full flex-col justify-between px-3 py-4">
        <div className="space-y-4">
          {/* Top prominent "+ Add Transaction" button (Gmail compose style) */}
          <div className={isCollapsed ? 'flex justify-center' : ''}>
            <button
              type="button"
              onClick={onOpenAddModal}
              title="Add Transaction"
              aria-label="Add Transaction"
              className={`inline-flex items-center justify-center bg-[#2563EB] text-white font-semibold shadow-sm transition-all duration-200 hover:bg-blue-700 active:scale-[0.98] ${
                isCollapsed
                  ? 'h-11 w-11 rounded-2xl'
                  : 'w-full gap-2.5 rounded-2xl px-4 py-3 text-sm'
              }`}
            >
              <Plus className="h-5 w-5 shrink-0 stroke-[2.5]" />
              {!isCollapsed && <span className="truncate">Add Transaction</span>}
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Primary navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex w-full items-center rounded-xl text-sm font-medium transition-all duration-150 ${
                    isCollapsed ? 'justify-center h-11 px-0' : 'gap-3 px-3.5 py-2.5'
                  } ${
                    isActive
                      ? isDarkMode
                        ? 'bg-blue-500/15 text-blue-400 font-semibold'
                        : 'bg-blue-50 text-[#2563EB] font-semibold'
                      : isDarkMode
                        ? 'text-stone-400 hover:bg-white/[0.05] hover:text-stone-100'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-colors ${
                      isActive
                        ? isDarkMode
                          ? 'text-blue-400'
                          : 'text-[#2563EB]'
                        : isDarkMode
                          ? 'text-stone-400 group-hover:text-stone-200'
                          : 'text-slate-500 group-hover:text-slate-800'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Subtle footer note when expanded */}
        {!isCollapsed && (
          <div
            className={`px-3 pt-4 text-[11px] border-t ${
              isDarkMode ? 'border-white/[0.06] text-stone-500' : 'border-slate-100 text-slate-400'
            }`}
          >
            FinanceTracker v2.0
          </div>
        )}
      </div>
    </aside>
  );
};
