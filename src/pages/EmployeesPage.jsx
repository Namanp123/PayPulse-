import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Edit3,
  Trash2,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToCSV, formatCurrency } from '../utils/calculations';
import { EmptyState, StatusBadge } from '../components/UIPrimitives';

const EMPTY_FORM = {
  empCode: '',
  name: '',
  email: '',
  phone: '',
  department: 'Engineering',
  designation: '',
  status: 'Active',
  location: 'HQ',
  joinDate: '2026-12-26',
};

export default function EmployeesPage() {
  const {
    currentUser,
    permissions,
    departments,
    employees,
    payrollRows,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    requestConfirm,
  } = useApp();

  const deptNames = useMemo(
    () => (departments.length > 0 ? departments.map((d) => d.name) : ['Engineering', 'Operations', 'Finance & Payroll', 'People & HR']),
    [departments]
  );

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [detailEmp, setDetailEmp] = useState(null);

  const visibleEmployees = useMemo(() => {
    const base = permissions.canViewAllEmployees
      ? employees
      : employees.filter((e) => e.id === currentUser?.employeeId);

    return base.filter((e) => {
      const q = search.toLowerCase();
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.empCode.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || e.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [employees, permissions, currentUser, search, deptFilter, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      empCode: emp.empCode,
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      department: emp.department,
      designation: emp.designation,
      status: emp.status,
      location: emp.location || 'Bengaluru',
      joinDate: emp.joinDate || '2026-01-01',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validateAndSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) errs.email = 'Valid work email is required.';
    if (!form.phone.trim()) errs.phone = 'Contact phone is required.';
    if (!form.designation.trim()) errs.designation = 'Designation is required.';
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    if (editingId) {
      updateEmployee(editingId, form);
    } else {
      addEmployee(form);
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    exportToCSV(
      'employees.csv',
      ['Employee ID', 'Name', 'Email', 'Phone', 'Department', 'Designation', 'Status'],
      visibleEmployees.map((e) => [
        e.empCode,
        e.name,
        e.email,
        e.phone,
        e.department,
        e.designation,
        e.status,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, email or role..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>

            {permissions.canManageEmployees && (
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Employee
              </button>
            )}
          </div>
        </div>

        {/* Department Filter Chips */}
        {permissions.canViewAllEmployees && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {['All', ...deptNames].map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  deptFilter === dept
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Role notice for Employee */}
      {!permissions.canViewAllEmployees && (
        <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 font-medium">
          Employee Role View: Showing your personal employee record only. Contact HR Admin to update directory records.
        </div>
      )}

      {/* Table / Cards */}
      {visibleEmployees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching employees"
          description="Try clearing your search query or department filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Designation</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {visibleEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full bg-gradient-to-br ${emp.avatarBg || 'from-indigo-500 to-violet-500'} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {emp.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{emp.name}</div>
                          <div className="text-xs text-slate-500 font-mono">{emp.empCode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs text-slate-700">{emp.email}</div>
                      <div className="text-[11px] text-slate-400">{emp.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      {emp.department}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{emp.designation}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={emp.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailEmp(emp)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {permissions.canManageEmployees && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(emp)}
                              title="Edit Employee"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Employee Record?',
                                  message: `This will permanently remove ${emp.name} (${emp.empCode}) and their associated records.`,
                                  confirmLabel: 'Delete Employee',
                                  onConfirm: () => deleteEmployee(emp.id),
                                })
                              }
                              title="Delete Employee"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Employee Record' : 'Add New Employee'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={validateAndSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="e.g. Meera Krishnan"
                  />
                  {formErrors.name && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Employee ID (optional)
                  </label>
                  <input
                    type="text"
                    value={form.empCode}
                    onChange={(e) => setForm({ ...form, empCode: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Auto-generated if blank"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="name@company.com"
                  />
                  {formErrors.email && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.email}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="+91 98765 00000"
                  />
                  {formErrors.phone && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {deptNames.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Designation *
                  </label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="e.g. Software Engineer"
                  />
                  {formErrors.designation && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.designation}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Details Modal */}
      {detailEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${detailEmp.avatarBg || 'from-indigo-500 to-violet-500'} flex items-center justify-center font-extrabold text-base`}
                >
                  {detailEmp.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-base font-bold">{detailEmp.name}</h3>
                  <p className="text-xs text-indigo-200">
                    {detailEmp.designation} • {detailEmp.empCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailEmp(null)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{detailEmp.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{detailEmp.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{detailEmp.department}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{detailEmp.location || 'Bengaluru'}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="font-bold text-slate-800 mb-2">Leave Balances (Days Remaining)</p>
                <div className="grid grid-cols-3 gap-2">
                  {['Annual', 'Sick', 'Casual'].map((t) => (
                    <div key={t} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <div className="text-lg font-extrabold text-indigo-600">
                        {detailEmp.leaveBalances?.[t] ?? 0}
                      </div>
                      <div className="text-[11px] text-slate-500">{t}</div>
                    </div>
                  ))}
                </div>
              </div>

              {(() => {
                const pay = payrollRows.find((p) => p.employeeId === detailEmp.id);
                if (!pay) return null;
                return (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-700">
                        Est. Net Pay (Dec 2026)
                      </div>
                      <div className="text-base font-extrabold text-emerald-900">
                        {formatCurrency(pay.netPay)}
                      </div>
                    </div>
                    <StatusBadge status={detailEmp.status} />
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
