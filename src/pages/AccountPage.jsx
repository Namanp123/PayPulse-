import React from 'react';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  Shield,
  BadgeCheck,
  Settings,
  ReceiptIndianRupee,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import { StatusBadge } from '../components/UIPrimitives';

export default function AccountPage() {
  const {
    currentUser,
    permissions,
    employees,
    leaveTypes,
    attendance,
    payrollRows,
    setActiveTab,
  } = useApp();

  const myEmp = employees.find((e) => e.id === currentUser?.employeeId);
  const myPayroll = payrollRows.find((r) => r.employeeId === currentUser?.employeeId);
  const myAttendance = attendance.filter((a) => a.employeeId === currentUser?.employeeId);
  const presentCount = myAttendance.filter((a) =>
    ['Present', 'Late', 'Half-Day'].includes(a.status)
  ).length;
  const attPct = myAttendance.length > 0 ? Math.round((presentCount / myAttendance.length) * 100) : 100;

  const initials = (myEmp?.name || currentUser?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 animate-page-in">
      {/* Hero Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-28 sm:h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 relative">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-semibold cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" /> Preferences
          </button>
        </div>

        <div className="relative z-10 px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 border-4 border-white dark:border-slate-900 shadow-lg flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
              {initials}
            </div>
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {myEmp?.name || currentUser?.name}
                </h2>
                <StatusBadge status={myEmp?.status || 'Active'} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {myEmp?.designation || currentUser?.designation} •{' '}
                <span className="font-mono font-semibold text-indigo-600">
                  {myEmp?.empCode || `USR-${currentUser?.id}`}
                </span>
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold w-fit">
            <Shield className="w-3.5 h-3.5" />
            {currentUser?.role}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Employee Information */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Employee Details</h3>
              <p className="text-[11px] text-slate-500">Official profile synced from HR directory</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <DetailItem
              icon={BadgeCheck}
              label="Employee ID"
              value={myEmp?.empCode || `USR-${currentUser?.id}`}
              mono
            />
            <DetailItem
              icon={Mail}
              label="Work Email"
              value={myEmp?.email || currentUser?.email}
            />
            <DetailItem
              icon={Phone}
              label="Contact Phone"
              value={myEmp?.phone || 'Not provided'}
            />
            <DetailItem
              icon={Building2}
              label="Department"
              value={myEmp?.department || currentUser?.department}
            />
            <DetailItem
              icon={Briefcase}
              label="Designation"
              value={myEmp?.designation || currentUser?.designation}
            />
            <DetailItem
              icon={Calendar}
              label="Hire Date"
              value={myEmp?.joinDate || '—'}
              mono
            />
          </div>
        </div>

        {/* Right: Attendance, Leave & Salary Snapshot */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Quick Snapshot</h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('attendance')}
                className="text-left p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/70 hover:shadow-sm transition cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-emerald-600 mb-1.5" />
                <div className="text-xl font-extrabold text-emerald-800">{attPct}%</div>
                <div className="text-[11px] text-emerald-700 font-medium">Attendance Rate</div>
              </button>

              {permissions.canAccessPayroll && (
                <button
                  type="button"
                  onClick={() => setActiveTab('payroll')}
                  className="text-left p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200/70 hover:shadow-sm transition cursor-pointer"
                >
                  <ReceiptIndianRupee className="w-4 h-4 text-indigo-600 mb-1.5" />
                  <div className="text-xl font-extrabold text-indigo-800">
                    {formatCurrency(myPayroll?.netPay ?? 0)}
                  </div>
                  <div className="text-[11px] text-indigo-700 font-medium">Latest Net Pay</div>
                </button>
              )}
            </div>

            {leaveTypes.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-800">Leave Balances</span>
                  {permissions.canAccessLeave && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('leave')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                    >
                      Manage <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {leaveTypes.map((lt) => (
                    <div
                      key={lt.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-600 truncate pr-2">{lt.name}</span>
                      <span className="font-extrabold text-slate-900 shrink-0">
                        {myEmp?.leaveBalances?.[lt.name] ?? lt.annualAllowanceDays}d
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-slate-400">{label}</div>
        <div
          className={`text-xs font-bold text-slate-900 mt-0.5 truncate ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value}
        </div>
      </div>
    </div>
  );
}
