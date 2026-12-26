import React, { useMemo, useState } from 'react';
import {
  Plus,
  Check,
  X,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  CalendarOff,
  CalendarRange,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeLeaveConflict, calculateDaysBetween } from '../utils/calculations';
import { EmptyState, StatusBadge } from '../components/UIPrimitives';

const LEAVE_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#ef4444'];

export default function LeavePage() {
  const {
    currentUser,
    permissions,
    employees,
    leaveTypes,
    leaves,
    submitLeaveRequest,
    reviewLeaveRequest,
  } = useApp();

  const [statusTab, setStatusTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState({});
  const [form, setForm] = useState({
    leaveTypeId: '',
    startDate: '2026-12-28',
    endDate: '2026-12-29',
    reason: '',
  });
  const [formError, setFormError] = useState('');

  const myEmployee = employees.find((e) => e.id === currentUser?.employeeId) || employees[0];
  const activeLeaveTypeId = form.leaveTypeId || leaveTypes[0]?.id || 1;

  const visibleLeaves = useMemo(() => {
    return leaves.filter((l) => {
      if (!permissions.canApproveLeaves && l.employeeId !== currentUser?.employeeId) {
        return false;
      }
      if (statusTab !== 'All' && l.status !== statusTab) return false;
      return true;
    });
  }, [leaves, permissions, currentUser, statusTab]);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setFormError('');
    const days = calculateDaysBetween(form.startDate, form.endDate);
    if (days <= 0) {
      setFormError('End date must be on or after the start date.');
      return;
    }
    if (form.reason.trim().length < 3) {
      setFormError('Please provide a brief reason (at least 3 characters).');
      return;
    }
    const chosenType = leaveTypes.find((lt) => lt.id === Number(activeLeaveTypeId));
    const available = myEmployee?.leaveBalances?.[chosenType?.name] ?? 30;
    if (chosenType?.isPaid && days > available) {
      setFormError(`Insufficient ${chosenType.name} balance (${available} days remaining).`);
      return;
    }

    await submitLeaveRequest({
      leaveTypeId: Number(activeLeaveTypeId),
      startDate: form.startDate,
      endDate: form.endDate,
      reason: form.reason.trim(),
    });
    setForm({ leaveTypeId: '', startDate: '2026-12-28', endDate: '2026-12-29', reason: '' });
    setModalOpen(false);
  };

  // Visual Team Leave Timeline (approved & pending in Dec 2026)
  const timelineLeaves = useMemo(
    () => leaves.filter((l) => l.status !== 'Rejected' && l.startDate.startsWith('2026-12')),
    [leaves]
  );

  return (
    <div className="space-y-5">
      {/* Leave Balance Cards + Apply Button */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {leaveTypes.map((lt, idx) => {
          const bal = myEmployee?.leaveBalances?.[lt.name] ?? lt.annualAllowanceDays;
          return (
            <div
              key={lt.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">{lt.name}</span>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: LEAVE_COLORS[idx % LEAVE_COLORS.length] }}
                />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-extrabold text-slate-900">{bal}</span>
                <span className="text-xs text-slate-400 ml-1">days left</span>
              </div>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                {lt.isPaid ? 'Paid Leave' : 'Deducted from Payroll'}
              </span>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="col-span-2 lg:col-span-1 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white p-4 shadow-md flex flex-col items-center justify-center gap-2 transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold">Request Leave</span>
        </button>
      </div>

      {/* Visual Team Leave Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <CalendarRange className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">
            December 2026 Team Leave Timeline
          </h3>
        </div>
        <div className="space-y-2.5">
          {timelineLeaves.map((l) => {
            const emp = employees.find((e) => e.id === l.employeeId);
            const startDay = Number(l.startDate.slice(8, 10));
            const endDay = Number(l.endDate.slice(8, 10));
            const leftPct = ((startDay - 1) / 31) * 100;
            const widthPct = Math.max(4, ((endDay - startDay + 1) / 31) * 100);
            return (
              <div key={l.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                <div className="col-span-4 sm:col-span-3 truncate">
                  <span className="font-semibold text-slate-800">{emp?.name}</span>
                  <span className="text-[10px] text-slate-400 ml-1.5 hidden sm:inline">
                    {emp?.department}
                  </span>
                </div>
                <div className="col-span-8 sm:col-span-9 h-6 bg-slate-100 rounded-full relative overflow-hidden">
                  <div
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className={`absolute top-0.5 bottom-0.5 rounded-full flex items-center justify-center text-[10px] font-bold px-2 truncate ${
                      l.status === 'Approved'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-400 text-amber-950'
                    }`}
                    title={`${l.type}: ${l.startDate} to ${l.endDate} (${l.status})`}
                  >
                    Dec {startDay}
                    {endDay !== startDay ? `–${endDay}` : ''} ({l.type})
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
          {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => {
            const count = leaves.filter(
              (l) =>
                (permissions.canApproveLeaves || l.employeeId === currentUser?.employeeId) &&
                (tab === 'All' || l.status === tab)
            ).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusTab === tab
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Leave Requests List */}
      {visibleLeaves.length === 0 ? (
        <EmptyState
          icon={CalendarOff}
          title="No leave requests in this view"
          description="Use the Request Leave button above to submit a new leave application."
        />
      ) : (
        <div className="space-y-3">
          {visibleLeaves.map((req) => {
            const emp = employees.find((e) => e.id === req.employeeId);
            const conflict =
              req.status === 'Pending' ? analyzeLeaveConflict(req, leaves, employees) : null;

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {emp?.name || req.employeeId}
                      </span>
                      <span className="text-xs text-slate-400">• {emp?.department}</span>
                      <StatusBadge status={req.status} />
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {req.type} ({req.days}d)
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      <span className="font-mono font-semibold text-slate-800">
                        {req.startDate} → {req.endDate}
                      </span>{' '}
                      — {req.reason}
                    </p>
                    {req.reviewedBy && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Reviewed by <strong>{req.reviewedBy}</strong>
                        {req.reviewNote ? `: "${req.reviewNote}"` : ''}
                      </p>
                    )}
                  </div>

                  {/* Approve / Reject Controls for Manager & HR */}
                  {permissions.canApproveLeaves && req.status === 'Pending' && (
                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <input
                        type="text"
                        value={reviewNotes[req.id] || ''}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder="Optional manager note..."
                        className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 w-full sm:w-52 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            reviewLeaveRequest(req.id, 'Approved', reviewNotes[req.id])
                          }
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewLeaveRequest(req.id, 'Rejected', reviewNotes[req.id])
                          }
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Leave Conflict Advisor Badge */}
                {conflict && (
                  <div
                    className={`flex items-start gap-2 p-3 rounded-xl border text-xs ${
                      conflict.level === 'high'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : conflict.level === 'medium'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    {conflict.level === 'low' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 font-bold mr-1.5">
                        <Sparkles className="w-3 h-3" /> AI Coverage Advisor ({conflict.label}):
                      </span>
                      {conflict.message}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Apply Leave Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Apply for Leave</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleApplyLeave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Leave Type
                </label>
                <select
                  value={activeLeaveTypeId}
                  onChange={(e) => setForm({ ...form, leaveTypeId: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                >
                  {leaveTypes.map((lt) => (
                    <option key={lt.id} value={lt.id}>
                      {lt.name} ({myEmployee?.leaveBalances?.[lt.name] ?? lt.annualAllowanceDays}d left)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-800">
                Duration: {calculateDaysBetween(form.startDate, form.endDate)} day(s)
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason *</label>
                <textarea
                  rows={3}
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Briefly describe your leave reason..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
