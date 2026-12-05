import React from 'react';
import {
  ArrowLeftRight,
  LayoutDashboard,
  Settings,
  Target,
} from 'lucide-react';
import { AppRoute } from '../../types';

export interface NavItemConfig {
  id: AppRoute;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', mobileLabel: 'Trans.', icon: ArrowLeftRight },
  { id: 'budgets', label: 'Budgets', mobileLabel: 'Budgets', icon: Target },
  { id: 'settings', label: 'Settings', mobileLabel: 'Settings', icon: Settings },
];
