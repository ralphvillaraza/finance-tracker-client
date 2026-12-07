import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AppRoute, MonthSelection } from '../../types';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { MonthSwitcherPill } from './MonthSwitcherPill';

interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenAddModal: () => void;
  selectedMonth: MonthSelection;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetCurrentMonth: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  userName: string;
  isGuestMode?: boolean;
  onRequestAuth?: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  onOpenAddModal,
  selectedMonth,
  onPrevMonth,
  onNextMonth,
  onResetCurrentMonth,
  isDarkMode,
  onToggleTheme,
  userName,
  isGuestMode = false,
  onRequestAuth,
  onLogout,
  children,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-200 ${
        isDarkMode
          ? 'bg-[#121114] text-[#f5f5f4] selection:bg-blue-600 selection:text-white'
          : 'bg-[#F4F7FA] text-slate-900 selection:bg-blue-200 selection:text-slate-900'
      }`}
    >
      <Topbar
        activeRoute={activeRoute}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
        selectedMonth={selectedMonth}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
        onResetCurrentMonth={onResetCurrentMonth}
        isDarkMode={isDarkMode}
        onToggleTheme={onToggleTheme}
        userName={userName}
        isGuestMode={isGuestMode}
        onRequestAuth={onRequestAuth}
        onLogout={onLogout}
      />

      {/* Desktop / Tablet Collapsible Sidebar */}
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        onOpenAddModal={onOpenAddModal}
        isCollapsed={isSidebarCollapsed}
        isDarkMode={isDarkMode}
      />

      {/* Main Content Area (reduced body padding on mobile, cleared for BottomNav) */}
      <main
        className={`pt-14 md:pt-16 pb-24 md:pb-6 min-h-screen flex flex-col transition-all duration-200 ease-in-out ${
          isSidebarCollapsed ? 'md:pl-[72px]' : 'md:pl-60'
        }`}
      >
        <div className="flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-3 sm:py-6">
          {/* Guest Mode Warning Banner (Desktop & Mobile) */}
          {isGuestMode && (
            <div
              role="status"
              className={`mb-3 sm:mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between rounded-xl border px-3 sm:px-4 py-2 text-xs transition-colors ${
                isDarkMode
                  ? 'border-amber-500/25 bg-amber-500/10 text-amber-200'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <div className="flex items-start sm:items-center gap-2 min-w-0">
                <AlertTriangle
                  className={`h-4 w-4 shrink-0 mt-0.5 sm:mt-0 ${
                    isDarkMode ? 'text-amber-300' : 'text-amber-600'
                  }`}
                />
                <span className="leading-snug">
                  <strong>Guest Mode:</strong> Your data is only saved in this browser and may be lost if cleared. Log in or Sign up to save your data permanently.
                </span>
              </div>
              {onRequestAuth && (
                <button
                  type="button"
                  onClick={onRequestAuth}
                  className={`self-start sm:self-auto shrink-0 font-semibold underline underline-offset-2 transition-opacity hover:opacity-80 ${
                    isDarkMode ? 'text-amber-300' : 'text-[#2563EB]'
                  }`}
                >
                  Log in / Sign up
                </button>
              )}
            </div>
          )}

          {/* Mobile centered Month Switcher directly below topbar */}
          <div className="mb-3 flex justify-center md:hidden">
            <MonthSwitcherPill
              selectedMonth={selectedMonth}
              onPrevMonth={onPrevMonth}
              onNextMonth={onNextMonth}
              onResetCurrentMonth={onResetCurrentMonth}
              isDarkMode={isDarkMode}
              variant="floating"
            />
          </div>

          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        onOpenAddModal={onOpenAddModal}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};
