import React, { useState } from 'react';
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
