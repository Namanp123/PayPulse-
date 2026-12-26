import React from 'react';
import { Shield, CheckCircle2, XCircle, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PERMISSION_MATRIX = [
  {
    feature: 'Active Headcount & Employee List',
    hr: 'Full CRUD',
    manager: 'View Team',
    employee: false,
    payroll: 'View Only',
  },
  {
    feature: 'Attendance Tracking & Heatmap',
    hr: true,
    manager: true,
    employee: 'Self Only',
    payroll: 'Audit View',
  },
  {
    feature: 'Apply Leave & Check Leave Balance',
    hr: true,
    manager: true,
    employee: true,
    payroll: false,
  },
  {
    feature: 'Approve / Disapprove Employee Leaves',
    hr: true,
    manager: true,
    employee: false,
    payroll: false,
  },
  {
    feature: 'Assign Tasks & Track Agreed / Disagreed',
    hr: true,
    manager: true,
    employee: 'Agree / Disagree',
    payroll: false,
  },
  {
    feature: 'Configure Salary Structure & Bonus',
    hr: true,
    manager: false,
    employee: false,
    payroll: true,
  },
  {
    feature: 'Payroll Estimation, Payslip & Bonus Review',
    hr: true,
    manager: false,
    employee: 'Own Payslip',
    payroll: true,
  },
];

export default function RolesPage() {
  const { currentUser } = useApp();

  return (
    <div className="space-y-6">
      {/* Active Account Role Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Signed-in Account</div>
            <div className="text-base font-bold text-slate-900">{currentUser?.name}</div>
            <div className="text-xs text-slate-500">{currentUser?.email}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            Role: {currentUser?.role}
          </span>
        </div>
      </div>

      {/* Permissions Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Role Permissions Matrix</h3>
          <p className="text-xs text-slate-500">
            Filtered navigation and feature access across HR Admin, Manager, Employee, and Payroll Officer roles
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Feature / Module</th>
                <th className="py-3.5 px-4 text-center">HR Admin</th>
                <th className="py-3.5 px-4 text-center">Manager</th>
                <th className="py-3.5 px-4 text-center">Employee</th>
                <th className="py-3.5 px-4 text-center">Payroll Officer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{row.feature}</td>
                  {['hr', 'manager', 'employee', 'payroll'].map((roleKey) => (
                    <td key={roleKey} className="py-3.5 px-4 text-center">
                      <PermCell value={row[roleKey]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PermCell({ value }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center text-emerald-600">
        <CheckCircle2 className="w-4 h-4" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center justify-center text-slate-300">
        <XCircle className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-[11px]">
      {value}
    </span>
  );
}
