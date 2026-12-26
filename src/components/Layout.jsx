import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarOff,
  ClipboardList,
  SlidersHorizontal,
  ReceiptIndianRupee,
  Shield,
  Bell,
  Sparkles,
  LogOut,
  Sun,
  Moon,
  UserCircle,
  Settings,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Layout({ children }) {
  const {
    currentUser,
    permissions,
    activeTab,
    setActiveTab,
    notifications,
    logout,
    setAiDrawerOpen,
    theme,
    toggleTheme,
    leaves,
    tasks,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);

  // Strictly role-filtered navigation items
  const navItems = useMemo(() => {
    const items = [
      { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    ];

    if (permissions.canViewAllEmployees) {
      items.push({ id: 'employees', label: 'Employees', shortLabel: 'Team', icon: Users });
    }

    items.push({
      id: 'attendance',
      label: permissions.isEmployee ? 'My Attendance' : 'Attendance',
      shortLabel: 'Attend',
      icon: CalendarCheck,
    });

    if (permissions.canAccessLeave) {
      items.push({
        id: 'leave',
        label: permissions.isEmployee ? 'My Leaves' : 'Leave',
        shortLabel: 'Leave',
        icon: CalendarOff,
      });
    }

    if (permissions.canAccessTasks) {
      items.push({
        id: 'tasks',
        label: permissions.isEmployee ? 'My Tasks' : 'Assign Tasks',
        shortLabel: 'Tasks',
        icon: ClipboardList,
      });
    }

    if (permissions.canAccessSalarySetup) {
      items.push({
        id: 'salary',
        label: 'Salary & Bonus',
        shortLabel: 'Salary',
        icon: SlidersHorizontal,
      });
    }

    if (permissions.canAccessPayroll) {
      items.push({
        id: 'payroll',
        label: permissions.isEmployee ? 'Payslip & Bonus' : 'Payroll Preview',
        shortLabel: 'Payroll',
        icon: ReceiptIndianRupee,
      });
    }

    items.push({ id: 'roles', label: 'Roles & Access', shortLabel: 'Roles', icon: Shield });
    items.push({ id: 'account', label: 'Account', shortLabel: 'Account', icon: UserCircle });
    items.push({ id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings });
    return items;
  }, [permissions]);

  const pendingLeaveCount = leaves.filter((l) => l.status === 'Pending').length;
  const pendingTaskCount = permissions.isEmployee
    ? tasks.filter((t) => t.assignedTo === currentUser?.employeeId && t.status === 'Pending').length
    : tasks.filter((t) => t.status === 'Pending').length;

  return (
    <div className="min-h-screen flex bg-transparent text-slate-900">
      {/* Desktop Sidebar — Frosted Glass over Live Background */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white/55 dark:bg-slate-950/65 backdrop-blur-2xl text-slate-700 dark:text-slate-200 border-r border-white/60 dark:border-slate-800/70 shadow-sm no-print">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200/60 dark:border-slate-800/70">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
            PP
          </div>
          <div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              PayPulse <span className="text-indigo-600 dark:text-indigo-400">HR</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              {currentUser?.role} Portal
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'leave' && permissions.canApproveLeaves
                ? pendingLeaveCount
                : item.id === 'tasks'
                ? pendingTaskCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-200/60 dark:border-slate-800/70 space-y-2">
          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 hover:bg-indigo-600/20 dark:hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-700 dark:text-indigo-200 text-xs font-semibold transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-300" />
            Ask AI Assistant
          </button>

          <div className="flex items-center justify-between px-2 pt-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {currentUser?.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {currentUser?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Header — Frosted Glass */}
        <header className="sticky top-0 z-30 h-16 bg-white/55 dark:bg-slate-950/60 backdrop-blur-2xl border-b border-white/60 dark:border-slate-800/70 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-extrabold text-xs shrink-0">
              PP
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {navItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-500">
                December 2026 Cycle • {currentUser?.role} View
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Current User Role Pill (click to open Account) */}
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              title="View Account Details"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-indigo-300 text-xs cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">{currentUser?.name}</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                {currentUser?.role}
              </span>
            </button>

            {/* Quick Settings Shortcut */}
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              title="Settings & Customization"
              aria-label="Open Settings"
              className={`p-2 rounded-xl border transition cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {/* AI Assistant Quick Button */}
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              title="Open AI Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden md:inline">AI Copilot</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Action Center</span>
                    <span className="text-[11px] text-slate-400">{notifications.length} items</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(n.tab);
                          setNotifOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{n.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Sign Out */}
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-1 py-1.5 flex items-center justify-around shadow-lg no-print">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition cursor-pointer ${
                active ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
