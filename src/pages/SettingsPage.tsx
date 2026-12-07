import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AuthUser, CategoryItem, TransactionType } from '../types';
import { CATEGORY_COLOR_PALETTE } from '../utils/finance';
import { InstallAppButton } from '../components/common/InstallAppButton';

interface SettingsPageProps {
  user: AuthUser;
  isGuestMode?: boolean;
  categories: CategoryItem[];
  isDarkMode: boolean;
  onAddCategory: (name: string, type: TransactionType, color: string) => Promise<CategoryItem | null> | CategoryItem | null;
  onUpdateCategory: (id: string, name: string, color: string) => Promise<void> | void;
  onDeleteCategory: (id: string) => Promise<void> | void;
  onToggleTheme: () => void;
  onResetDemoData: () => Promise<void> | void;
  onRequestAuth?: () => void;
  onLogout: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  isGuestMode = false,
  categories,
  isDarkMode,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onToggleTheme,
  onResetDemoData,
  onRequestAuth,
  onLogout,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLOR_PALETTE[0]);
  const [catFilter, setCatFilter] = useState<TransactionType>('expense');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingColor, setEditingColor] = useState(CATEGORY_COLOR_PALETTE[0]);

  const [statusMessage, setStatusMessage] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(null);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const userInitial = (user.username?.trim()?.[0] || 'U').toUpperCase();

  const visibleCategories = categories.filter(
    (c) => c.type === catFilter && c.is_active !== false && c.name.trim().toLowerCase() !== 'other'
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    const exists = categories.some(
      (c) => c.type === catFilter && c.name.toLowerCase() === trimmed.toLowerCase()
      && c.is_active !== false
    );
    if (exists) {
      setStatusMessage(`Category "${trimmed}" already exists under ${catFilter}.`);
      return;
    }

    try {
      await onAddCategory(trimmed, catFilter, newCatColor);
      setNewCatName('');
      setStatusMessage(`Added category "${trimmed}".`);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to add category.');
    }
  };

  const startEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setEditingName(cat.name);
    setEditingColor(cat.color);
  };

  const saveEdit = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    const current = categories.find((c) => c.id === id);
    if (
      current &&
      categories.some(
        (c) =>
          c.id !== id &&
          c.type === current.type &&
          c.name.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setStatusMessage(`Category "${trimmed}" already exists under ${current.type}.`);
      return;
    }
    try {
      await onUpdateCategory(id, trimmed, editingColor);
      setEditingId(null);
      setStatusMessage(`Updated category "${trimmed}".`);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to update category.');
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsDeletingCategory(true);
    try {
      await onDeleteCategory(deletingCategory.id);
      setStatusMessage(`Deleted category "${deletingCategory.name}".`);
      setDeletingCategory(null);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to delete category.');
    } finally {
      setIsDeletingCategory(false);
    }
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      await onResetDemoData();
      setStatusMessage('All transactions and budgets have been permanently deleted.');
      setShowResetConfirm(false);
    } finally {
      setIsResetting(false);
    }
  };

  const cardSurface = isDarkMode
    ? 'bg-[#1a181c] border-white/[0.08]'
    : 'bg-[#FFFFFF] border-slate-200';

  return (
    <div className="space-y-3 sm:space-y-6 max-w-5xl">
      {statusMessage && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
            isDarkMode
              ? 'border-blue-500/30 bg-blue-500/10 text-blue-300'
              : 'border-blue-200 bg-blue-50 text-[#2563EB]'
          }`}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="p-0.5 hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 1. Account Profile Details */}
      <section className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft ${cardSurface}`}>
        <div
          className={`pb-4 mb-5 border-b flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            isDarkMode ? 'border-white/[0.06]' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className={`text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
              Account Profile
            </h2>
            <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              {isGuestMode
                ? 'Local browser session — sign in to save permanently to the cloud'
                : 'Your authenticated FinanceTracker account details'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold ${
              isGuestMode
                ? isDarkMode
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-amber-50 text-amber-700'
                : isDarkMode
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isGuestMode ? 'Guest Mode' : 'Verified Account'}
          </span>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-xl font-bold text-white shadow-sm">
              {isGuestMode ? 'G' : userInitial}
            </div>
            <div className="space-y-1">
              <div className={`text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
                {isGuestMode ? 'Guest' : user.username}
              </div>
              <div className={`text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                {isGuestMode ? 'Saved locally in this browser only' : user.email}
              </div>
              {!isGuestMode && (
                <div className={`text-[11px] ${isDarkMode ? 'text-stone-500' : 'text-slate-400'}`}>
                  Account ID: #{user.id}
                </div>
              )}
            </div>
          </div>

          {isGuestMode && onRequestAuth ? (
            <button
              type="button"
              onClick={onRequestAuth}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Log in / Sign up</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                isDarkMode
                  ? 'border-white/[0.08] bg-white/[0.04] text-stone-200 hover:bg-white/[0.08]'
                  : 'border-slate-200 bg-[#F4F7FA] text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </section>

      {/* 2. Category Manager */}
      <section className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft ${cardSurface}`}>
        <div
          className={`pb-4 mb-5 border-b flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            isDarkMode ? 'border-white/[0.06]' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className={`text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
              Category Manager
            </h2>
            <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              Add, edit, or delete categories and color tags used across transactions & budgets
            </p>
          </div>

          {/* Filter Expense / Income categories */}
          <div
            className={`inline-flex p-1 rounded-xl text-xs font-medium self-start ${
              isDarkMode ? 'bg-white/[0.05]' : 'bg-[#F4F7FA]'
            }`}
          >
            <button
              type="button"
              onClick={() => setCatFilter('expense')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                catFilter === 'expense'
                  ? isDarkMode
                    ? 'bg-blue-500/20 text-blue-300 font-semibold'
                    : 'bg-blue-50 text-[#2563EB] font-semibold'
                  : isDarkMode
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Expense Categories
            </button>
            <button
              type="button"
              onClick={() => setCatFilter('income')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                catFilter === 'income'
                  ? isDarkMode
                    ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                    : 'bg-emerald-50 text-emerald-700 font-semibold'
                  : isDarkMode
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Income Categories
            </button>
          </div>
        </div>

        {/* Add Category Form */}
        <form
          onSubmit={handleAdd}
          className={`mb-5 rounded-xl border p-4 space-y-3 ${
            isDarkMode ? 'border-white/[0.06] bg-white/[0.02]' : 'border-slate-200 bg-[#F4F7FA]'
          }`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-5">
              <label className={`block text-[11px] font-medium mb-1 ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                Category Name
              </label>
              <input
                type="text"
                placeholder="e.g. Travel or Side Hustle"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                required
                className={`w-full rounded-xl border px-3 py-2 text-xs focus:border-[#2563EB] focus:outline-none ${
                  isDarkMode
                    ? 'bg-[#1a181c] border-white/[0.08] text-[#f5f5f4] placeholder-stone-500'
                    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div className="sm:col-span-5 flex flex-col justify-between">
              <span className={`block text-[11px] font-medium mb-1 ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                Color Tag
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className={`text-xs font-medium ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                  {newCatColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </form>

        {/* Category List */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visibleCategories.map((cat) => {
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  isDarkMode
                    ? 'border-white/[0.06] bg-white/[0.02]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {isEditing ? (
                  <div className="flex flex-1 items-center gap-2 min-w-0">
                    <input
                      type="color"
                      value={editingColor}
                      onChange={(e) => setEditingColor(e.target.value)}
                      className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className={`flex-1 min-w-0 rounded-lg border px-2.5 py-1 text-xs focus:border-[#2563EB] focus:outline-none ${
                        isDarkMode
                          ? 'bg-[#1a181c] border-white/[0.1] text-white'
                          : 'bg-[#F4F7FA] border-slate-200 text-slate-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(cat.id)}
                      title="Save"
                      className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      title="Cancel"
                      className={`rounded-lg p-1.5 ${
                        isDarkMode ? 'text-stone-400 hover:bg-white/[0.06]' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span
                        className={`truncate text-xs font-semibold ${
                          isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-800'
                        }`}
                      >
                        {cat.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        title="Edit category"
                        aria-label={`Edit ${cat.name}`}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isDarkMode
                            ? 'text-stone-400 hover:bg-white/[0.06] hover:text-white'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        title="Delete category"
                        aria-label={`Delete ${cat.name}`}
                        disabled={visibleCategories.length <= 1}
                        className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                          isDarkMode
                            ? 'text-stone-400 hover:bg-white/[0.06] hover:text-rose-400'
                            : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-modal ${
              isDarkMode
                ? 'border-white/[0.08] bg-[#1a181c] text-[#f5f5f4]'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <h3 className="text-base font-semibold">
              Delete "{deletingCategory.name}"?
            </h3>
            <p className={`mt-2 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              It will be removed from your category list. Any past transactions using it will stay saved.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                disabled={isDeletingCategory}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                  isDarkMode
                    ? 'text-stone-300 hover:bg-white/[0.08]'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDeleteCategory()}
                disabled={isDeletingCategory}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeletingCategory ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. App Preferences */}
      <section className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft ${cardSurface}`}>
        <div
          className={`pb-4 mb-5 border-b ${
            isDarkMode ? 'border-white/[0.06]' : 'border-slate-200'
          }`}
        >
          <h2 className={`text-base font-semibold ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
            App Preferences
          </h2>
          <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
            Customize visual theme and display defaults (Currency: ₱ PHP)
          </p>
        </div>

        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className={`text-sm font-medium ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
                Appearance Mode
              </div>
              <div className={`text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
                Currently using {isDarkMode ? 'Night Mode' : 'Light Mode'}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className={`inline-flex items-center justify-center rounded-xl border px-4 py-2 text-xs font-semibold self-start transition-colors ${
                isDarkMode
                  ? 'border-white/[0.08] bg-white/[0.04] text-stone-200 hover:bg-white/[0.08]'
                  : 'border-slate-200 bg-[#F4F7FA] text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              Switch to {isDarkMode ? 'Light Mode' : 'Night Mode'}
            </button>
          </div>

          {/* In-App PWA Install Prompt */}
          <InstallAppButton isDarkMode={isDarkMode} />
        </div>
      </section>

      {/* 4. Danger Zone Card */}
      <section
        className={`rounded-2xl border p-3.5 sm:p-6 shadow-soft ${
          isDarkMode
            ? 'bg-[#1a181c] border-rose-500/30'
            : 'bg-[#FFFFFF] border-rose-200'
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDarkMode ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-50 text-rose-600'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className={`text-base font-semibold ${isDarkMode ? 'text-rose-300' : 'text-rose-700'}`}>
                Danger Zone
              </h2>
              <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-600'}`}>
                Permanently delete all your transactions and budgets for this account.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isResetting}
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            <RotateCcw className={`h-4 w-4 ${isResetting ? 'animate-spin' : ''}`} />
            <span>{isResetting ? 'Resetting...' : 'Reset Demo Data'}</span>
          </button>
        </div>
      </section>

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-modal ${
              isDarkMode
                ? 'border-white/[0.08] bg-[#1a181c] text-[#f5f5f4]'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <h3 className="text-base font-semibold">Reset All Data?</h3>
            <p className={`mt-2 text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
              This will permanently delete all your transactions and budgets. This cannot be undone.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                disabled={isResetting}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                  isDarkMode
                    ? 'text-stone-300 hover:bg-white/[0.08]'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleResetDemo()}
                disabled={isResetting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {isResetting ? 'Resetting...' : 'Reset Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
