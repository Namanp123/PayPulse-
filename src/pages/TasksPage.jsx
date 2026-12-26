import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Plus,
  ThumbsUp,
  ThumbsDown,
  X,
  Calendar,
  User,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, StatusBadge } from '../components/UIPrimitives';

export default function TasksPage() {
  const { currentUser, permissions, employees, tasks, assignTask, respondToTask } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [notes, setNotes] = useState({});
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: employees[0]?.id || '',
    priority: 'Medium',
    dueDate: '2026-12-30',
  });
  const [formError, setFormError] = useState('');

  const visibleTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (permissions.isEmployee && t.assignedTo !== currentUser?.employeeId) {
        return false;
      }
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [tasks, permissions.isEmployee, currentUser, statusFilter]);

  const counts = useMemo(() => {
    const base = permissions.isEmployee
      ? tasks.filter((t) => t.assignedTo === currentUser?.employeeId)
      : tasks;
    return {
      All: base.length,
      Pending: base.filter((t) => t.status === 'Pending').length,
      Agreed: base.filter((t) => t.status === 'Agreed').length,
      Disagreed: base.filter((t) => t.status === 'Disagreed').length,
    };
  }, [tasks, permissions.isEmployee, currentUser]);

  const handleAssign = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Please add a brief task description.');
      return;
    }
    assignTask({
      ...form,
      assignedTo: Number(form.assignedTo) || employees[0]?.id,
    });
    setForm({
      title: '',
      description: '',
      assignedTo: employees[0]?.id || 'emp-1',
      priority: 'Medium',
      dueDate: '2026-12-30',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {permissions.canAssignTasks
                ? 'Task Assignments & Employee Responses'
                : 'My Assigned Tasks'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {permissions.canAssignTasks
                ? 'Assign tasks to employees and track whether they agreed or disagreed.'
                : 'Review tasks assigned by HR or your Manager and mark whether you agree or disagree.'}
            </p>
          </div>
        </div>

        {permissions.canAssignTasks && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" /> Assign Task
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 w-fit">
        {['All', 'Pending', 'Agreed', 'Disagreed'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              statusFilter === tab
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab} ({counts[tab]})
          </button>
        ))}
      </div>

      {/* Task Cards */}
      {visibleTasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No tasks in this category"
          description={
            permissions.canAssignTasks
              ? 'Click "Assign Task" above to assign a new task to an employee.'
              : 'You have no tasks matching this status right now.'
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => {
            const assignee = employees.find((e) => e.id === task.assignedTo);
            const isMyTask = task.assignedTo === currentUser?.employeeId;

            return (
              <div
                key={task.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
                      <StatusBadge status={task.status} />
                      <StatusBadge status={task.priority} />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{task.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        Assigned to: <strong className="text-slate-800">{assignee?.name || 'Employee'}</strong>
                      </span>
                      <span>
                        Assigned by:{' '}
                        <strong className="text-slate-800">
                          {task.assignedByName} ({task.assignedByRole})
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Due: <strong className="text-slate-800">{task.dueDate}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Employee Response Controls */}
                  {isMyTask && task.status === 'Pending' && (
                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <input
                        type="text"
                        value={notes[task.id] || ''}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder="Optional comment or reason..."
                        className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 w-full sm:w-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => respondToTask(task.id, 'Agreed', notes[task.id])}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" /> Agree
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToTask(task.id, 'Disagreed', notes[task.id])}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" /> Disagree
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Response Note Banner */}
                {task.status !== 'Pending' && (
                  <div
                    className={`flex items-start gap-2 p-3 rounded-xl border text-xs ${
                      task.status === 'Agreed'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">
                        Employee {task.status === 'Agreed' ? 'Agreed' : 'Disagreed'}:
                      </span>{' '}
                      {task.responseNote || 'No additional comment provided.'}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Assign Task Modal (HR & Manager) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Assign Task to Employee</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleAssign} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Employee
                </label>
                <select
                  value={form.assignedTo}
                  onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.department} • {emp.empCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Complete sprint release checklist"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide clear instructions and deliverables..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    required
                  />
                </div>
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
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
