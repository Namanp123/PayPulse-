import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  Printer,
  RefreshCw,
  Sparkles,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportToCSV,
  formatCurrency,
  generatePayslipExplanation,
} from '../utils/calculations';

export default function PayrollPreviewPage() {
  const {
    currentUser,
    permissions,
    payrollRows,
    runPayrollPreview,
    downloadPayslipPdf,
    showToast,
  } = useApp();
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [showAIExplanation, setShowAIExplanation] = useState(false);
  const [runningPreview, setRunningPreview] = useState(false);

  const handleRefreshPayroll = async () => {
    setRunningPreview(true);
    try {
      await runPayrollPreview(12, 2026, 22);
    } finally {
      setRunningPreview(false);
    }
  };

  const visibleRows = useMemo(() => {
    if (permissions.canRunPayroll || permissions.isManager) {
      return payrollRows;
    }
    return payrollRows.filter((r) => r.employeeId === currentUser?.employeeId);
  }, [payrollRows, permissions, currentUser]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, r) => ({
        gross: acc.gross + r.grossPay,
        bonus: acc.bonus + (r.bonus || 0),
        deductions: acc.deductions + r.totalDeductions,
        net: acc.net + r.netPay,
      }),
      { gross: 0, bonus: 0, deductions: 0, net: 0 }
    );
  }, [visibleRows]);

  const handleExportCSV = () => {
    exportToCSV(
      'payroll_preview_dec_2026.csv',
      [
        'Emp Code',
        'Employee',
        'Department',
        'Basic',
        'Allowances',
        'Gross',
        'Tax + PF',
        'Attendance/Leave Deductions',
        'Net Pay',
      ],
      visibleRows.map((r) => [
        r.empCode,
        r.employeeName,
        r.department,
        r.basicPay,
        r.totalAllowances,
        r.grossPay,
        r.taxDeduction + r.pfDeduction,
        r.unpaidLeaveDeduction + r.halfDayDeduction + r.lateDeduction,
        r.netPay,
      ])
    );
    showToast('Exported Payroll CSV', 'success');
  };

  const openPayslip = (row) => {
    setSelectedSlip(row);
    setShowAIExplanation(false);
  };

  const aiExplanation = useMemo(
    () => (selectedSlip ? generatePayslipExplanation(selectedSlip) : null),
    [selectedSlip]
  );

  return (
    <div className="space-y-5">
      {/* Advisory Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-start gap-3 text-xs text-slate-700">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <strong>Payroll Estimate Notice:</strong> Monthly calculations and payslip previews are for internal payroll preview only and do not constitute statutory tax or legal payroll advice.
        </p>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">Total Gross Pay</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {formatCurrency(totals.gross)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Across {visibleRows.length} employee(s)
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-indigo-200 p-4 shadow-xs bg-indigo-50/30">
          <div className="text-xs font-semibold text-indigo-700">Bonus</div>
          <div className="text-2xl font-extrabold text-indigo-700 mt-1">
            +{formatCurrency(totals.bonus)}
          </div>
          <div className="text-[11px] text-indigo-500 mt-0.5">Included in gross earnings</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">Total Deductions</div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">
            -{formatCurrency(totals.deductions)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Tax, PF, Unpaid Leave & Late rules
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-xs bg-emerald-50/30">
          <div className="text-xs font-semibold text-emerald-700">Estimated Net Payout</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatCurrency(totals.net)}
          </div>
          <div className="text-[11px] text-emerald-600 mt-0.5">December 2026 Cycle</div>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Monthly Payroll Preview — Dec 2026</h3>
            <p className="text-xs text-slate-500">
              Automatically syncs with Salary Setup, Attendance logs, and Approved Leaves
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {permissions.canRunPayroll && (
              <button
                type="button"
                disabled={runningPreview}
                onClick={handleRefreshPayroll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${runningPreview ? 'animate-spin' : ''}`} />
                {runningPreview ? 'Calculating...' : 'Recalculate Payroll'}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Payroll CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4">Basic + Allow.</th>
                <th className="py-3.5 px-4">Bonus</th>
                <th className="py-3.5 px-4">Gross Pay</th>
                <th className="py-3.5 px-4">Statutory Ded.</th>
                <th className="py-3.5 px-4">Attendance / LWP</th>
                <th className="py-3.5 px-4">Est. Net Pay</th>
                <th className="py-3.5 px-4 text-right">Sample Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleRows.map((row) => {
                const attDed =
                  row.unpaidLeaveDeduction + row.halfDayDeduction + row.lateDeduction;
                return (
                  <tr key={row.employeeId} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{row.employeeName}</div>
                      <div className="text-[11px] text-slate-500">
                        {row.empCode} • {row.department}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {formatCurrency(row.basicPay)} + {formatCurrency(row.totalAllowances)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-indigo-600">
                      +{formatCurrency(row.bonus || 0)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {formatCurrency(row.grossPay)}
                    </td>
                    <td className="py-3.5 px-4 text-rose-600">
                      -{formatCurrency(row.taxDeduction + row.pfDeduction)}
                    </td>
                    <td className="py-3.5 px-4">
                      {attDed > 0 ? (
                        <span className="font-semibold text-orange-600">
                          -{formatCurrency(attDed)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> ₹0
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-emerald-700 text-sm">
                      {formatCurrency(row.netPay)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openPayslip(row)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold transition cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Payslip
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Branded Sample Payslip Modal + AI Payslip Explainer */}
      {selectedSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden my-auto">
            {/* Modal Action Header (hidden when printing) */}
            <div className="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 no-print">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-bold">Sample Payslip Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAIExplanation((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {showAIExplanation ? 'Hide AI Explainer' : 'Explain My Payslip'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadPayslipPdf(selectedSlip)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlip(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* AI Payslip Explainer Panel */}
            {showAIExplanation && aiExplanation && (
              <div className="mx-6 mt-5 p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs space-y-2 no-print">
                <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  AI Payslip Explainer
                </div>
                <p className="font-semibold text-indigo-950">{aiExplanation.headline}</p>
                <ul className="list-disc pl-5 space-y-1 text-indigo-900">
                  {aiExplanation.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <p className="text-[11px] font-semibold text-indigo-700 pt-1">
                  {aiExplanation.tip}
                </p>
              </div>
            )}

            {/* Printable Payslip Body */}
            <div id="printable-payslip" className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xl font-extrabold text-slate-900">
                    PayPulse <span className="text-indigo-600">HR</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Monthly Salary Statement • Bengaluru, India
                  </div>
                </div>
                <div className="sm:text-right">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pay Period
                  </div>
                  <div className="text-sm font-bold text-slate-900">{selectedSlip.month}</div>
                </div>
              </div>

              {/* Employee Meta */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-4 text-xs">
                <div>
                  <div className="text-slate-400">Employee</div>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedSlip.employeeName}</div>
                </div>
                <div>
                  <div className="text-slate-400">Employee ID</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">
                    {selectedSlip.empCode}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Department</div>
                  <div className="font-semibold text-slate-800 mt-0.5">
                    {selectedSlip.department}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Attendance Summary</div>
                  <div className="font-semibold text-slate-800 mt-0.5">
                    {selectedSlip.stats.presentDays}P / {selectedSlip.stats.lateDays}L /{' '}
                    {selectedSlip.stats.effectiveUnpaidDays}LWP
                  </div>
                </div>
              </div>

              {/* Earnings vs Deductions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-emerald-50 px-4 py-2.5 font-bold text-emerald-900 border-b border-emerald-100">
                    Earnings
                  </div>
                  <div className="p-4 space-y-2.5">
                    <SlipLine label="Basic Pay" value={selectedSlip.basicPay} />
                    <SlipLine label="House Rent Allowance (HRA)" value={selectedSlip.hra} />
                    <SlipLine label="Transport Allowance" value={selectedSlip.transportAllowance} />
                    <SlipLine label="Special Allowance" value={selectedSlip.specialAllowance} />
                    <SlipLine label="Bonus" value={selectedSlip.bonus || 0} />
                    <div className="border-t border-slate-200 pt-2.5 flex justify-between font-bold text-slate-900">
                      <span>Gross Earnings</span>
                      <span>{formatCurrency(selectedSlip.grossPay)}</span>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-rose-50 px-4 py-2.5 font-bold text-rose-900 border-b border-rose-100">
                    Deductions
                  </div>
                  <div className="p-4 space-y-2.5">
                    <SlipLine label="Income Tax" value={selectedSlip.taxDeduction} />
                    <SlipLine label="Provident Fund (PF)" value={selectedSlip.pfDeduction} />
                    <SlipLine
                      label={`Unpaid Leave / Absent (${
                        selectedSlip.stats.effectiveUnpaidDays + selectedSlip.stats.absentDays
                      }d)`}
                      value={selectedSlip.unpaidLeaveDeduction}
                    />
                    <SlipLine
                      label={`Late / Half-Day Adj.`}
                      value={selectedSlip.lateDeduction + selectedSlip.halfDayDeduction}
                    />
                    <div className="border-t border-slate-200 pt-2.5 flex justify-between font-bold text-rose-700">
                      <span>Total Deductions</span>
                      <span>-{formatCurrency(selectedSlip.totalDeductions)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Net Pay Total */}
              <div className="p-5 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Net Take-Home Pay</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Effective Salary Date: {selectedSlip.effectiveDate}
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
                  {formatCurrency(selectedSlip.netPay)}
                </div>
              </div>
              <p className="text-[10px] text-slate-400 text-center">
                This payslip preview is generated for payroll estimation only and is not statutory tax advice.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SlipLine({ label, value }) {
  return (
    <div className="flex justify-between text-slate-700">
      <span>{label}</span>
      <span className="font-semibold text-slate-900">{formatCurrency(value)}</span>
    </div>
  );
}
