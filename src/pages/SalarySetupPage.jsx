import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Save, SlidersHorizontal, Sparkles } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';

const COLORS = ['#4f46e5', '#10b981', '#06b6d4', '#f59e0b', '#ef4444'];

export default function SalarySetupPage() {
  const { currentUser, permissions, employees, salaries, updateSalaryStructure } = useApp();

  const selectableEmployees = permissions.canEditSalary
    ? employees
    : employees.filter((e) => e.id === currentUser?.employeeId);

  const [selectedEmpId, setSelectedEmpId] = useState(
    selectableEmployees[0]?.id || currentUser?.employeeId || ''
  );

  // Keep selected employee valid as data loads or role changes
  useEffect(() => {
    if (!permissions.canEditSalary && currentUser?.employeeId) {
      setSelectedEmpId(currentUser.employeeId);
    } else if (selectableEmployees.length > 0 && !selectableEmployees.some((e) => e.id === Number(selectedEmpId))) {
      setSelectedEmpId(selectableEmployees[0].id);
    }
  }, [permissions.canEditSalary, currentUser, selectableEmployees, selectedEmpId]);

  const currentSalary = useMemo(
    () =>
      salaries.find((s) => s.employeeId === Number(selectedEmpId)) || {
        basicPay: 5000,
        hra: 480,
        transportAllowance: 160,
        specialAllowance: 160,
        bonus: 0,
        taxDeduction: 300,
        pfDeduction: 120,
        effectiveDate: '2026-12-01',
      },
    [salaries, selectedEmpId]
  );

  const [form, setForm] = useState(currentSalary);

  // Interactive What-If Simulator Sliders
  const [simBonus, setSimBonus] = useState(0);
  const [simUnpaidDays, setSimUnpaidDays] = useState(0);
  const [simLateDays, setSimLateDays] = useState(0);

  useEffect(() => {
    setForm(currentSalary);
  }, [currentSalary]);

  const gross =
    Number(form.basicPay || 0) +
    Number(form.hra || 0) +
    Number(form.transportAllowance || 0) +
    Number(form.specialAllowance || 0) +
    Number(form.bonus || 0);

  const baseDeductions = Number(form.taxDeduction || 0) + Number(form.pfDeduction || 0);
  const perDay = gross / 22;
  const simUnpaidDed = Math.round(simUnpaidDays * perDay);
  const simLateDed = simLateDays >= 3 ? (simLateDays - 2) * 350 : 0;
  const simulatedNet = Math.max(0, gross + simBonus - baseDeductions - simUnpaidDed - simLateDed);

  const chartData = [
    { name: 'Basic Pay', value: Number(form.basicPay || 0) },
    { name: 'HRA', value: Number(form.hra || 0) },
    { name: 'Transport', value: Number(form.transportAllowance || 0) },
    { name: 'Special + Bonus', value: Number(form.specialAllowance || 0) + Number(form.bonus || 0) + simBonus },
    { name: 'Deductions', value: baseDeductions + simUnpaidDed + simLateDed },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    updateSalaryStructure(selectedEmpId, {
      basicPay: Math.max(0, Number(form.basicPay)),
      hra: Math.max(0, Number(form.hra)),
      transportAllowance: Math.max(0, Number(form.transportAllowance)),
      specialAllowance: Math.max(0, Number(form.specialAllowance)),
      bonus: Math.max(0, Number(form.bonus || 0)),
      taxDeduction: Math.max(0, Number(form.taxDeduction)),
      pfDeduction: Math.max(0, Number(form.pfDeduction)),
      effectiveDate: form.effectiveDate,
    });
  };

  return (
    <div className="space-y-5">
      {/* RBAC Guard Banner for Employee / Manager */}
      {!permissions.canEditSalary && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Read-Only Access ({currentUser?.role})</p>
            <p className="mt-0.5">
              You can view your own salary breakdown and test the What-If Simulator below, but only{' '}
              <strong>HR Admin</strong> or <strong>Payroll Officer</strong> can modify payroll settings.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Salary Structure Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Salary Structure Configuration</h3>
              <p className="text-xs text-slate-500">
                Basic pay, allowances, deductions and effective date
              </p>
            </div>
            {permissions.canEditSalary && (
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.empCode})
                  </option>
                ))}
              </select>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MoneyField
                label="Basic Pay (₹)"
                value={form.basicPay}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, basicPay: v })}
              />
              <MoneyField
                label="House Rent Allowance — HRA (₹)"
                value={form.hra}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, hra: v })}
              />
              <MoneyField
                label="Transport Allowance (₹)"
                value={form.transportAllowance}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, transportAllowance: v })}
              />
              <MoneyField
                label="Special Allowance (₹)"
                value={form.specialAllowance}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, specialAllowance: v })}
              />
              <MoneyField
                label="Performance / Monthly Bonus (₹)"
                value={form.bonus ?? 0}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, bonus: v })}
              />
              <MoneyField
                label="Income Tax Deduction (₹)"
                value={form.taxDeduction}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, taxDeduction: v })}
              />
              <MoneyField
                label="Provident Fund — PF (₹)"
                value={form.pfDeduction}
                disabled={!permissions.canEditSalary}
                onChange={(v) => setForm({ ...form, pfDeduction: v })}
              />
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Effective Date
                </label>
                <input
                  type="date"
                  value={form.effectiveDate}
                  disabled={!permissions.canEditSalary}
                  onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">Gross Pay</div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  {formatCurrency(gross)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">Fixed Deductions</div>
                <div className="text-sm sm:text-base font-extrabold text-rose-600 mt-0.5">
                  -{formatCurrency(baseDeductions)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">Base Net Pay</div>
                <div className="text-sm sm:text-base font-extrabold text-emerald-600 mt-0.5">
                  {formatCurrency(Math.max(0, gross - baseDeductions))}
                </div>
              </div>
            </div>

            {permissions.canEditSalary && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save Salary Structure
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right: Interactive "What-If" Salary Simulator */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-indigo-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Interactive “What-If” Simulator</h3>
              <p className="text-[11px] text-slate-500">
                Drag sliders to preview take-home pay changes live
              </p>
            </div>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={74}
                  paddingAngle={3}
                >
                  {chartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Performance Bonus</span>
                <span className="text-emerald-600">+{formatCurrency(simBonus)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={25000}
                step={1000}
                value={simBonus}
                onChange={(e) => setSimBonus(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Unpaid Leave Days</span>
                <span className="text-rose-600">
                  {simUnpaidDays}d (-{formatCurrency(simUnpaidDed)})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={simUnpaidDays}
                onChange={(e) => setSimUnpaidDays(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Late Check-Ins (3+ triggers ₹350/day)</span>
                <span className="text-amber-600">
                  {simLateDays}d (-{formatCurrency(simLateDed)})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={simLateDays}
                onChange={(e) => setSimLateDays(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between">
            <div>
              <div className="text-[11px] text-indigo-100 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Simulated Take-Home
              </div>
              <div className="text-2xl font-extrabold mt-0.5">{formatCurrency(simulatedNet)}</div>
            </div>
            {(simBonus > 0 || simUnpaidDays > 0 || simLateDays > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSimBonus(0);
                  setSimUnpaidDays(0);
                  setSimLateDays(0);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MoneyField({ label, value, disabled, onChange }) {
  const displayValue = value === '' || value === null || value === undefined ? '' : String(value);

  const handleChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange('');
      return;
    }
    // Strip leading zeros like "01000" -> "1000"
    const cleaned = raw.replace(/^0+(?=\d)/, '');
    const parsed = Number(cleaned);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onChange(parsed);
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
      <input
        type="number"
        min={0}
        placeholder="0"
        value={displayValue}
        disabled={disabled}
        onFocus={(e) => {
          if (displayValue === '0') onChange('');
          else e.target.select();
        }}
        onBlur={() => {
          if (displayValue === '') onChange(0);
        }}
        onChange={handleChange}
        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
      />
    </div>
  );
}
