import React, { useMemo, useState } from 'react';
import {
  Play,
  Square,
  Plus,
  Download,
  Calendar,
  Building2,
  Home,
  X,
  CalendarCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToCSV } from '../utils/calculations';
import { EmptyState, StatusBadge } from '../components/UIPrimitives';

const HEATMAP_COLORS = {
  Present: 'bg-emerald-500 text-white border-emerald-600',
  Late: 'bg-amber-400 text-amber-950 border-amber-500',
  'Half-Day': 'bg-sky-400 text-sky-950 border-sky-500',
  'Paid Leave': 'bg-blue-500 text-white border-blue-600',
  'Unpaid Leave': 'bg-orange-500 text-white border-orange-600',
  Absent: 'bg-rose-500 text-white border-rose-600',
  Weekend: 'bg-slate-100 text-slate-400 border-slate-200',
  Unlogged: 'bg-white text-slate-400 border-slate-200 border-dashed',
};

export default function AttendancePage() {
  const {
    currentUser,
    permissions,
    employees,
    attendance,
    activeCheckIn,
    checkInNow,
    checkOutNow,
    addAttendanceEntry,
  } = useApp();

  const [workMode, setWorkMode] = useState('WFO');
  const [selectedEmpId, setSelectedEmpId] = useState(
    permissions.canViewAllEmployees ? employees[0]?.id || '' : currentUser?.employeeId || ''
  );
  const [statusFilter, setStatusFilter] = useState('All');
  const [entryModal, setEntryModal] = useState(false);
  const [entryForm, setEntryForm] = useState({
    employeeId: employees[0]?.id || '',
    date: '2026-12-26',
    status: 'Present',
    checkIn: '09:15',
    checkOut: '18:05',
    hours: 8.8,
    workMode: 'WFO',
  });

  const effectiveHeatmapEmpId = permissions.canViewAllEmployees
    ? Number(selectedEmpId) || employees[0]?.id
    : currentUser?.employeeId;

  // Build 31-day December 2026 heatmap grid
  const heatmapDays = useMemo(() => {
    const empLogs = attendance.filter((a) => a.employeeId === effectiveHeatmapEmpId);
    const byDate = {};
    empLogs.forEach((l) => {
      byDate[l.date] = l;
    });

    const days = [];
    for (let d = 1; d <= 31; d++) {
      const dateStr = `2026-12-${String(d).padStart(2, '0')}`;
      const dow = new Date(2026, 11, d).getDay();
      const log = byDate[dateStr];
      let status = 'Unlogged';
      if (log) status = log.status;
      else if (dow === 0 || dow === 6) status = 'Weekend';

      days.push({
        day: d,
        dateStr,
        weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dow],
        status,
        log,
      });
    }
    return days;
  }, [attendance, effectiveHeatmapEmpId]);

  const filteredLogs = useMemo(() => {
    return attendance
      .filter((a) => {
        if (!permissions.canViewAllEmployees && a.employeeId !== currentUser?.employeeId) {
          return false;
        }
        if (permissions.canViewAllEmployees && selectedEmpId && selectedEmpId !== 'ALL' && a.employeeId !== Number(selectedEmpId)) {
          return false;
        }
        if (statusFilter !== 'All' && a.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [attendance, permissions, currentUser, selectedEmpId, statusFilter]);

  const handleSaveEntry = (e) => {
    e.preventDefault();
    addAttendanceEntry({
      ...entryForm,
      hours: ['Paid Leave', 'Unpaid Leave', 'Absent'].includes(entryForm.status)
        ? 0
        : Number(entryForm.hours) || 8,
      checkIn: ['Paid Leave', 'Unpaid Leave', 'Absent'].includes(entryForm.status)
        ? '—'
        : entryForm.checkIn,
      checkOut: ['Paid Leave', 'Unpaid Leave', 'Absent'].includes(entryForm.status)
        ? '—'
        : entryForm.checkOut,
      workMode: ['Paid Leave', 'Unpaid Leave', 'Absent'].includes(entryForm.status)
        ? '—'
        : entryForm.workMode,
    });
    setEntryModal(false);
  };

  const handleExport = () => {
    exportToCSV(
      'attendance_dec_2026.csv',
      ['Date', 'Employee', 'Status', 'Check In', 'Check Out', 'Hours', 'Mode'],
      filteredLogs.map((a) => {
        const emp = employees.find((e) => e.id === a.employeeId);
        return [a.date, emp?.name || a.employeeId, a.status, a.checkIn, a.checkOut, a.hours, a.workMode];
      })
    );
  };

  const heatmapEmpName =
    employees.find((e) => e.id === effectiveHeatmapEmpId)?.name || currentUser?.name;

  return (
    <div className="space-y-5">
      {/* Top Action Bar: Daily Check-In + Sample Entry */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Daily Check-In / Check-Out</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeCheckIn
              ? `Currently clocked in (${activeCheckIn.workMode}) since ${new Date(
                  activeCheckIn.startedAt
                ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : 'Log your shift with one tap. Updates payroll calculations automatically.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!activeCheckIn ? (
            <>
              <div className="flex bg-slate-100 rounded-xl p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setWorkMode('WFO')}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                    workMode === 'WFO' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" /> WFO
                </button>
                <button
                  type="button"
                  onClick={() => setWorkMode('WFH')}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                    workMode === 'WFH' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" /> WFH
                </button>
              </div>
              <button
                type="button"
                onClick={() => checkInNow(workMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Check In Now
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={checkOutNow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" /> Check Out & Log
            </button>
          )}

          {permissions.canAddSampleAttendance && (
            <button
              type="button"
              onClick={() => setEntryModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Log Sample Entry
            </button>
          )}
        </div>
      </div>

      {/* GitHub-Style Attendance Heatmap */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                December 2026 Attendance Heatmap — {heatmapEmpName}
              </h3>
              <p className="text-[11px] text-slate-500">
                Visual day-by-day status tracker (reflects approved leaves & check-ins)
              </p>
            </div>
          </div>

          {permissions.canViewAllEmployees && (
            <select
              value={effectiveHeatmapEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.empCode})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-11 md:grid-cols-16 gap-2">
          {heatmapDays.map((d) => (
            <div
              key={d.dateStr}
              title={`${d.dateStr} (${d.weekday}): ${d.status}${
                d.log && d.log.checkIn !== '—' ? ` • ${d.log.checkIn}–${d.log.checkOut}` : ''
              }`}
              className={`rounded-xl border p-2 text-center transition hover:scale-105 cursor-default ${
                HEATMAP_COLORS[d.status] || HEATMAP_COLORS.Unlogged
              }`}
            >
              <div className="text-[10px] opacity-80 font-medium">{d.weekday}</div>
              <div className="text-sm font-extrabold leading-tight">{d.day}</div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600">
          {[
            ['Present', 'bg-emerald-500'],
            ['Late', 'bg-amber-400'],
            ['Half-Day', 'bg-sky-400'],
            ['Paid Leave', 'bg-blue-500'],
            ['Unpaid Leave', 'bg-orange-500'],
            ['Absent', 'bg-rose-500'],
            ['Weekend', 'bg-slate-200'],
          ].map(([label, dot]) => (
            <span key={label} className="inline-flex items-center gap-1.5 font-medium">
              <span className={`w-2.5 h-2.5 rounded-xs ${dot}`} />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900">
            Attendance Logs ({filteredLogs.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50"
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half-Day">Half-Day</option>
              <option value="Paid Leave">Paid Leave</option>
              <option value="Unpaid Leave">Unpaid Leave</option>
              <option value="Absent">Absent</option>
            </select>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarCheck}
              title="No attendance logs match"
              description="Try changing the status filter or logging a new entry."
            />
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Check-In</th>
                  <th className="py-3 px-4">Check-Out</th>
                  <th className="py-3 px-4">Hours</th>
                  <th className="py-3 px-4">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.slice(0, 60).map((a) => {
                  const emp = employees.find((e) => e.id === a.employeeId);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-700">{a.date}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {emp?.name || a.employeeId}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">{a.checkIn}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{a.checkOut}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{a.hours}h</td>
                      <td className="py-3 px-4 text-slate-500">{a.workMode}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Sample Attendance Entry Modal */}
      {entryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Record Attendance Entry</h3>
              <button
                type="button"
                onClick={() => setEntryModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSaveEntry} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee</label>
                <select
                  value={entryForm.employeeId}
                  onChange={(e) => setEntryForm({ ...entryForm, employeeId: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.empCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={entryForm.date}
                    onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={entryForm.status}
                    onChange={(e) => setEntryForm({ ...entryForm, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Half-Day">Half-Day</option>
                    <option value="Paid Leave">Paid Leave</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Check-In</label>
                  <input
                    type="time"
                    value={entryForm.checkIn}
                    onChange={(e) => setEntryForm({ ...entryForm, checkIn: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Check-Out</label>
                  <input
                    type="time"
                    value={entryForm.checkOut}
                    onChange={(e) => setEntryForm({ ...entryForm, checkOut: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEntryModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
