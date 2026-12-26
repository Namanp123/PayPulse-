import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  CalendarCheck,
  Clock,
  ReceiptIndianRupee,
  Sparkles,
  Play,
  Square,
  AlertTriangle,
  CheckCircle2,
  Info,
  ArrowRight,
  Building2,
  Home,
  ClipboardList,
  Gift,
  CalendarOff,
  TrendingDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatCurrency, generateHRInsights } from '../utils/calculations';

const PIE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

export default function DashboardPage() {
  const {
    currentUser,
    permissions,
    employees,
    attendance,
    leaves,
    tasks,
    payrollRows,
    activeCheckIn,
    checkInNow,
    checkOutNow,
    setActiveTab,
    setAiDrawerOpen,
  } = useApp();

  const [workMode, setWorkMode] = useState('WFO');
  const [elapsed, setElapsed] = useState('00:00:00');
  const [nowClock, setNowClock] = useState(() => new Date());

  useEffect(() => {
    const tick = setInterval(() => setNowClock(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!activeCheckIn) {
      setElapsed('00:00:00');
      return;
    }
    const update = () => {
      const diff = Math.max(0, Math.floor((Date.now() - new Date(activeCheckIn.startedAt)) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [activeCheckIn]);

  const activeHeadcount = employees.filter((e) => e.status !== 'Inactive').length;
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending');
  const totalGrossEstimate = payrollRows.reduce((s, r) => s + r.grossPay, 0);
  const totalDeductionsEstimate = payrollRows.reduce((s, r) => s + r.totalDeductions, 0);
  const totalPayrollEstimate = payrollRows.reduce((s, r) => s + r.netPay, 0);
  const totalBonusPool = payrollRows.reduce((s, r) => s + (r.bonus || 0), 0);

  const myEmployee = employees.find((e) => e.id === currentUser?.employeeId);
  const myPayroll = payrollRows.find((r) => r.employeeId === currentUser?.employeeId);
  const myLeavesRemaining = myEmployee?.leaveBalances
    ? Object.entries(myEmployee.leaveBalances)
        .filter(([k]) => ['PAID', 'SICK', 'CASUAL'].includes(k))
        .reduce((sum, [, v]) => sum + Number(v || 0), 0)
    : 0;

  const myTasks = tasks.filter((t) => t.assignedTo === currentUser?.employeeId);
  const myPendingTasks = myTasks.filter((t) => t.status === 'Pending').length;
  const agreedTasksCount = tasks.filter((t) => t.status === 'Agreed').length;
  const disagreedTasksCount = tasks.filter((t) => t.status === 'Disagreed').length;

  const attendanceRate = useMemo(() => {
    const scope = permissions.isEmployee
      ? attendance.filter((a) => a.employeeId === currentUser?.employeeId)
      : attendance;
    if (scope.length === 0) return 100;
    const good = scope.filter((a) => ['Present', 'Late', 'Half-Day'].includes(a.status)).length;
    return Math.round((good / scope.length) * 100);
  }, [attendance, permissions.isEmployee, currentUser]);

  const deptPayrollData = useMemo(() => {
    const map = {};
    payrollRows.forEach((r) => {
      map[r.department] = (map[r.department] || 0) + r.netPay;
    });
    return Object.entries(map).map(([name, total]) => ({ name, total }));
  }, [payrollRows]);

  const attendanceBreakdown = useMemo(() => {
    const scope = permissions.isEmployee
      ? attendance.filter((a) => a.employeeId === currentUser?.employeeId)
      : attendance;
    const counts = { Present: 0, Late: 0, Leave: 0, Absent: 0 };
    scope.forEach((a) => {
      if (a.status === 'Present' || a.status === 'Half-Day') counts.Present += 1;
      else if (a.status === 'Late') counts.Late += 1;
      else if (a.status.includes('Leave')) counts.Leave += 1;
      else counts.Absent += 1;
    });
    return [
      { name: 'Present', value: counts.Present },
      { name: 'Late', value: counts.Late },
      { name: 'Leave', value: counts.Leave },
      { name: 'Absent', value: counts.Absent },
    ];
  }, [attendance, permissions.isEmployee, currentUser]);

  const aiInsights = useMemo(
    () => generateHRInsights(employees, attendance, leaves, payrollRows),
    [employees, attendance, leaves, payrollRows]
  );

  // Role-tailored KPI Cards
  const kpiCards = useMemo(() => {
    if (permissions.isHR) {
      return [
        {
          label: 'Active Headcount',
          value: activeHeadcount,
          subtext: `${employees.length} total employees`,
          icon: Users,
          color: 'bg-indigo-50 text-indigo-600',
          tab: 'employees',
        },
        {
          label: 'Pending Leaves',
          value: pendingLeaves.length,
          subtext: 'Approve or disapprove',
          icon: Clock,
          color: 'bg-amber-50 text-amber-600',
          tab: 'leave',
        },
        {
          label: 'Payroll Estimation',
          value: formatCurrency(totalPayrollEstimate),
          subtext: `Includes ${formatCurrency(totalBonusPool)} bonus`,
          icon: ReceiptIndianRupee,
          color: 'bg-violet-50 text-violet-600',
          tab: 'payroll',
        },
        {
          label: 'Assigned Tasks',
          value: `${agreedTasksCount}✓ / ${disagreedTasksCount}✕`,
          subtext: `${tasks.length} total tasks tracked`,
          icon: ClipboardList,
          color: 'bg-emerald-50 text-emerald-600',
          tab: 'tasks',
        },
      ];
    }

    if (permissions.isManager) {
      return [
        {
          label: 'Team Headcount',
          value: activeHeadcount,
          subtext: 'Active team members',
          icon: Users,
          color: 'bg-indigo-50 text-indigo-600',
          tab: 'employees',
        },
        {
          label: 'Attendance Rate',
          value: `${attendanceRate}%`,
          subtext: 'December 2026 logs',
          icon: CalendarCheck,
          color: 'bg-emerald-50 text-emerald-600',
          tab: 'attendance',
        },
        {
          label: 'Pending Leaves',
          value: pendingLeaves.length,
          subtext: 'Needs manager review',
          icon: Clock,
          color: 'bg-amber-50 text-amber-600',
          tab: 'leave',
        },
        {
          label: 'Task Responses',
          value: `${agreedTasksCount}✓ / ${disagreedTasksCount}✕`,
          subtext: 'Agreed vs disagreed',
          icon: ClipboardList,
          color: 'bg-violet-50 text-violet-600',
          tab: 'tasks',
        },
      ];
    }

    if (permissions.isPayroll) {
      return [
        {
          label: 'Total Monthly Gross',
          value: formatCurrency(totalGrossEstimate),
          subtext: `Across ${payrollRows.length} employees`,
          icon: ReceiptIndianRupee,
          color: 'bg-indigo-50 text-indigo-600',
          tab: 'payroll',
        },
        {
          label: 'Bonus Pool',
          value: formatCurrency(totalBonusPool),
          subtext: 'Configured in Salary Setup',
          icon: Gift,
          color: 'bg-emerald-50 text-emerald-600',
          tab: 'salary',
        },
        {
          label: 'Total Deductions',
          value: `-${formatCurrency(totalDeductionsEstimate)}`,
          subtext: 'Tax, PF, LWP & late rules',
          icon: TrendingDown,
          color: 'bg-rose-50 text-rose-600',
          tab: 'payroll',
        },
        {
          label: 'Est. Net Payout',
          value: formatCurrency(totalPayrollEstimate),
          subtext: 'December 2026 cycle',
          icon: CheckCircle2,
          color: 'bg-violet-50 text-violet-600',
          tab: 'payroll',
        },
      ];
    }

    // Employee KPIs
    return [
      {
        label: 'My Attendance Rate',
        value: `${attendanceRate}%`,
        subtext: 'December 2026',
        icon: CalendarCheck,
        color: 'bg-emerald-50 text-emerald-600',
        tab: 'attendance',
      },
      {
        label: 'Leaves Remaining',
        value: `${myLeavesRemaining}d`,
        subtext: 'Annual, Sick & Casual',
        icon: CalendarOff,
        color: 'bg-blue-50 text-blue-600',
        tab: 'leave',
      },
      {
        label: 'Tasks to Review',
        value: myPendingTasks,
        subtext: `${myTasks.length} assigned by HR/Mgr`,
        icon: ClipboardList,
        color: 'bg-amber-50 text-amber-600',
        tab: 'tasks',
      },
      {
        label: 'My Net Pay & Bonus',
        value: formatCurrency(myPayroll?.netPay ?? 0),
        subtext: `Includes ${formatCurrency(myPayroll?.bonus ?? 0)} bonus`,
        icon: ReceiptIndianRupee,
        color: 'bg-violet-50 text-violet-600',
        tab: 'payroll',
      },
    ];
  }, [
    permissions,
    activeHeadcount,
    employees.length,
    pendingLeaves.length,
    totalPayrollEstimate,
    totalBonusPool,
    agreedTasksCount,
    disagreedTasksCount,
    tasks.length,
    attendanceRate,
    totalGrossEstimate,
    payrollRows.length,
    totalDeductionsEstimate,
    myLeavesRemaining,
    myPendingTasks,
    myTasks.length,
    myPayroll,
  ]);

  return (
    <div className="space-y-6">
      {/* Executive Atmospheric Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl border border-white/15 shadow-xl text-white"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(15, 23, 42, 0.90) 0%, rgba(30, 27, 75, 0.78) 52%, rgba(15, 23, 42, 0.65) 100%), url('/hero-banner.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-10 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Left: Badge, Title, Subtitle, Action Pills */}
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-slate-100">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {currentUser?.department || 'HQ'} • {currentUser?.role} Workspace • Dec 2026
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Welcome back, {currentUser?.name.split(' ')[0]}!
              </h2>
              <p className="text-slate-200/90 text-xs sm:text-sm mt-1.5 leading-relaxed">
                {permissions.isEmployee
                  ? `You have ${myLeavesRemaining} paid leave day(s) remaining, ${myPendingTasks} pending task(s) to review, and ${formatCurrency(myPayroll?.netPay ?? 0)} estimated net pay.`
                  : permissions.isPayroll
                  ? `December payroll estimation is ${formatCurrency(totalPayrollEstimate)} across ${payrollRows.length} employees, including ${formatCurrency(totalBonusPool)} in bonuses.`
                  : permissions.isManager
                  ? `Team attendance is ${attendanceRate}% across ${activeHeadcount} active members with ${pendingLeaves.length} pending leave request(s).`
                  : `${activeHeadcount} active employees • ${attendanceRate}% attendance rate • ${pendingLeaves.length} pending leave(s) • ${formatCurrency(totalPayrollEstimate)} estimated payout.`}
              </p>
            </div>

            {/* Quick Action Pill Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {permissions.canRunPayroll && (
                <button
                  type="button"
                  onClick={() => setActiveTab('payroll')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md cursor-pointer"
                >
                  <ReceiptIndianRupee className="w-3.5 h-3.5" /> Payroll Preview
                </button>
              )}

              {permissions.isManager && (
                <button
                  type="button"
                  onClick={() => setActiveTab('leave')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" /> Review Leaves
                </button>
              )}

              {permissions.isEmployee && (
                <button
                  type="button"
                  onClick={() => setActiveTab('payroll')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md cursor-pointer"
                >
                  <ReceiptIndianRupee className="w-3.5 h-3.5" /> My Payslip &amp; Bonus
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('attendance')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-xs font-semibold cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5 text-emerald-300" /> Attendance Heatmap
              </button>

              {permissions.canAccessTasks && (
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-xs font-semibold cursor-pointer"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-sky-300" />{' '}
                  {permissions.isEmployee ? 'My Tasks' : 'Assign Tasks'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setAiDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Ask AI Copilot
              </button>
            </div>
          </div>

          {/* Right: Frosted Glass Live Clock & Shift Card */}
          <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-2xl p-4 sm:p-5 min-w-[270px] sm:min-w-[300px] shadow-lg space-y-3.5 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-slate-200/80 font-medium">
                  {nowClock.toLocaleDateString('en-IN', {
                    weekday: 'long',
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-white mt-0.5">
                  {nowClock.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                  })}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                  {activeCheckIn ? `Clocked In (${activeCheckIn.workMode})` : 'Shift Timer'}
                </div>
                <div className="text-sm font-mono font-bold text-emerald-300">{elapsed}</div>
              </div>

              {!activeCheckIn ? (
                <div className="flex items-center gap-1.5">
                  <div className="flex bg-black/25 rounded-lg p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setWorkMode('WFO')}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md transition cursor-pointer ${
                        workMode === 'WFO' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-200'
                      }`}
                    >
                      <Building2 className="w-3 h-3" /> WFO
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkMode('WFH')}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md transition cursor-pointer ${
                        workMode === 'WFH' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-200'
                      }`}
                    >
                      <Home className="w-3 h-3" /> WFH
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => checkInNow(workMode)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" /> In
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={checkOutNow}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" /> Check Out
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Role-Specific KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <KpiCard
            key={card.label}
            label={card.label}
            value={card.value}
            subtext={card.subtext}
            icon={card.icon}
            color={card.color}
            onClick={() => setActiveTab(card.tab)}
          />
        ))}
      </div>

      {/* AI Insights Card (for HR, Manager, Payroll) */}
      {!permissions.isEmployee && (
        <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-xs p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  AI Attendance &amp; Payroll Insights
                </h3>
                <p className="text-[11px] text-slate-500">
                  Automated anomaly detection &amp; coverage summary
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Open AI Copilot <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiInsights
              .filter((ins) => !(permissions.isManager && ins.id === 'ins-payroll'))
              .map((ins) => {
                const toneMap = {
                  warning: 'bg-amber-50/70 border-amber-200 text-amber-900',
                  alert: 'bg-rose-50/70 border-rose-200 text-rose-900',
                  success: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
                  info: 'bg-sky-50/70 border-sky-200 text-sky-900',
                };
                const Icon =
                  ins.severity === 'warning' || ins.severity === 'alert'
                    ? AlertTriangle
                    : ins.severity === 'success'
                    ? CheckCircle2
                    : Info;
                return (
                  <div
                    key={ins.id}
                    className={`p-3.5 rounded-xl border ${toneMap[ins.severity] || toneMap.info}`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs">
                      <Icon className="w-4 h-4 shrink-0" />
                      {ins.title}
                    </div>
                    <p className="text-xs opacity-85 mt-1.5 leading-relaxed">{ins.detail}</p>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {permissions.canRunPayroll && (
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Department Payroll Distribution</h3>
              <p className="text-xs text-slate-500">Estimated net payout by department</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptPayrollData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div
          className={`${
            permissions.canRunPayroll ? 'lg:col-span-5' : 'lg:col-span-12'
          } bg-white rounded-2xl border border-slate-200 shadow-xs p-5`}
        >
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              {permissions.isEmployee ? 'My Attendance Mix' : 'Attendance Status Mix'}
            </h3>
            <p className="text-xs text-slate-500">Recorded logs for December 2026</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {attendanceBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
            {attendanceBreakdown.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs px-2.5 py-1.5 bg-slate-50 rounded-lg"
              >
                <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, subtext, icon: Icon, color, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md p-5 transition-all cursor-pointer group"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">{value}</div>
      <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
        <span>{subtext}</span>
        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500 transition" />
      </div>
    </button>
  );
}
