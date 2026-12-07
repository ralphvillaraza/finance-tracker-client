import React, { useEffect, useRef, useState } from 'react';
import { LogIn, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { AppRoute, MonthSelection } from '../../types';
import { MonthSwitcherPill } from './MonthSwitcherPill';

interface TopbarProps {
  activeRoute: AppRoute;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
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
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  budgets: 'Budgets',
  settings: 'Settings',
};

export const Topbar: React.FC<TopbarProps> = ({
  activeRoute,
  isSidebarCollapsed,
  onToggleSidebar,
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
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const displayName = isGuestMode ? 'Guest' : userName;
  const userInitial = (displayName?.trim()?.[0] || 'U').toUpperCase();

  useEffect(() => {
    if (!isProfileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isProfileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 h-14 md:h-16 transition-colors duration-200 ${
        isDarkMode ? 'bg-[#1a181c] text-[#f5f5f4]' : 'bg-[#FFFFFF] text-slate-900'
      }`}
    >
      <div className="relative flex h-full w-full items-center justify-between gap-2 px-3 md:px-4">
        {/* Left: Hamburger (desktop) + Brand Logo + Divider + Active Page Title (desktop) */}
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation sidebar"
            title="Toggle sidebar"
            className={`hidden md:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              isDarkMode
                ? 'text-stone-300 hover:bg-white/[0.08] hover:text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/images/Finance_Tracker_Logo.png"
              alt="FinanceTracker logo"
              className="h-8 w-8 shrink-0 rounded-lg object-contain"
            />
            <span
              className={`text-base sm:text-lg font-bold tracking-tight truncate ${
                isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'
              }`}
            >
              FinanceTracker
            </span>
          </div>

          <span
            aria-hidden="true"
            className={`hidden md:block h-5 w-px mx-1 ${
              isDarkMode ? 'bg-white/[0.1]' : 'bg-slate-200'
            }`}
          />

          <h1
            className={`hidden md:block truncate text-base font-semibold tracking-tight ${
              isDarkMode ? 'text-stone-200' : 'text-slate-700'
            }`}
          >
            {ROUTE_TITLES[activeRoute]}
          </h1>
        </div>

        {/* Center: Pill-shaped Month Switcher (desktop/tablet; mobile renders below topbar) */}
        <div className="hidden md:flex items-center justify-center">
          <MonthSwitcherPill
            selectedMonth={selectedMonth}
            onPrevMonth={onPrevMonth}
            onNextMonth={onNextMonth}
            onResetCurrentMonth={onResetCurrentMonth}
            isDarkMode={isDarkMode}
            variant="topbar"
          />
        </div>

        {/* Right: Circular Theme Button + User Profile Chip */}
        <div className="flex items-center justify-end gap-2">
          {/* Circular Night/Light Theme Icon Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to night mode'}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to night mode'}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isDarkMode
                ? 'border-white/[0.08] bg-white/[0.04] text-amber-300 hover:bg-white/[0.08]'
                : 'border-slate-200 bg-[#F4F7FA] text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Mobile: Circular avatar button with quick account/logout popover */}
          <div ref={profileMenuRef} className="relative md:hidden">
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              aria-label="Account menu"
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white shadow-sm ring-2 ${
                isDarkMode ? 'ring-[#1a181c]' : 'ring-white'
              }`}
            >
              {userInitial}
            </button>

            {isProfileMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-48 rounded-2xl border p-2 shadow-modal z-50 ${
                  isDarkMode
                    ? 'bg-[#1a181c] border-white/[0.08] text-[#f5f5f4]'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div
                  className={`px-3 py-2 border-b text-xs ${
                    isDarkMode ? 'border-white/[0.06] text-stone-400' : 'border-slate-100 text-slate-500'
                  }`}
                >
                  {isGuestMode ? 'Browsing as' : 'Signed in as'}
                  <div className={`mt-0.5 truncate font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {displayName}
                  </div>
                </div>
                {isGuestMode && onRequestAuth ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onRequestAuth();
                    }}
                    className={`mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      isDarkMode
                        ? 'text-blue-400 hover:bg-white/[0.06]'
                        : 'text-[#2563EB] hover:bg-blue-50'
                    }`}
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Log in / Sign up</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onLogout();
                    }}
                    className={`mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                      isDarkMode
                        ? 'text-rose-300 hover:bg-white/[0.06]'
                        : 'text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Log out</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Desktop: User Profile Chip with Username (or Guest) + Action */}
          <div
            className={`hidden md:inline-flex items-center gap-2 rounded-full border pl-1.5 pr-1.5 py-1 transition-colors ${
              isDarkMode
                ? 'border-white/[0.08] bg-white/[0.04]'
                : 'border-slate-200 bg-[#F4F7FA]'
            }`}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
              {userInitial}
            </div>
            <span
              className={`max-w-[110px] truncate text-xs font-semibold ${
                isDarkMode ? 'text-stone-200' : 'text-slate-700'
              }`}
            >
              {displayName}
            </span>
            {isGuestMode && onRequestAuth ? (
              <button
                type="button"
                onClick={onRequestAuth}
                title="Log in or Sign up"
                aria-label="Log in or Sign up"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isDarkMode
                    ? 'text-blue-400 hover:bg-white/[0.08]'
                    : 'text-[#2563EB] hover:bg-white hover:shadow-sm'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Log in</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onLogout}
                title="Log out"
                aria-label="Log out"
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
                  isDarkMode
                    ? 'text-stone-300 hover:bg-white/[0.08] hover:text-white'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Log out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom 1px border only separating topbar from main content area (seamless L-junction above sidebar on md+) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 h-px transition-all duration-200 left-0 ${
          isSidebarCollapsed ? 'md:left-[72px]' : 'md:left-60'
        } ${isDarkMode ? 'bg-white/[0.08]' : 'bg-slate-200'}`}
      />
    </header>
  );
};
