// Connects directly to the Express + Drizzle + PGlite/Postgres backend at /api (proxied to http://localhost:4000)

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const TOKEN_KEY = 'paypulse_auth_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

export function mapBackendRoleToKey(roleName) {
  const map = {
    hr_admin: 'hr',
    manager: 'manager',
    payroll_officer: 'payroll',
    employee: 'employee',
  };
  return map[roleName] || 'employee';
}

export function mapBackendRoleToLabel(roleName) {
  const map = {
    hr_admin: 'HR Admin',
    manager: 'Manager',
    payroll_officer: 'Payroll Officer',
    employee: 'Employee',
  };
  return map[roleName] || roleName;
}

export function formatBackendUser(u) {
  return {
    id: u.id,
    email: u.email,
    backendRole: u.role,
    roleKey: mapBackendRoleToKey(u.role),
    role: mapBackendRoleToLabel(u.role),
    employeeId: u.employeeId,
    name: u.fullName || u.email,
    designation: u.designation || mapBackendRoleToLabel(u.role),
    department: u.departmentName || 'General',
  };
}

export const backendApi = {
  // Auth
  async login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    if (data.token) setAuthToken(data.token);
    return { token: data.token, user: formatBackendUser(data.user) };
  },

  async me() {
    const data = await apiRequest('/auth/me');
    return formatBackendUser(data.user);
  },

  logout() {
    setAuthToken(null);
  },

  // Health
  health() {
    return apiRequest('/health');
  },

  // Departments & Employees
  getDepartments() {
    return apiRequest('/departments');
  },

  getEmployees() {
    return apiRequest('/employees');
  },

  createEmployee(payload) {
    return apiRequest('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEmployee(id, payload) {
    return apiRequest(`/employees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deactivateEmployee(id) {
    return apiRequest(`/employees/${id}/deactivate`, {
      method: 'PATCH',
    });
  },

  // Attendance
  getAttendance() {
    return apiRequest('/attendance');
  },

  checkIn(payload = {}) {
    return apiRequest('/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  checkOut(payload = {}) {
    return apiRequest('/attendance/check-out', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  createAttendance(payload) {
    return apiRequest('/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Leaves
  getLeaveTypes() {
    return apiRequest('/leave-types');
  },

  getLeaveRequests() {
    return apiRequest('/leave-requests');
  },

  createLeaveRequest(payload) {
    return apiRequest('/leave-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  reviewLeaveRequest(id, { status, reviewComment }) {
    return apiRequest(`/leave-requests/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewComment }),
    });
  },

  // Salaries
  getSalaries() {
    return apiRequest('/salaries');
  },

  saveSalary(payload) {
    return apiRequest('/salaries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Payroll
  getPayrollRuns() {
    return apiRequest('/payroll/runs');
  },

  getMyPayslips() {
    return apiRequest('/payroll/payslips/me');
  },

  generatePayrollPreview({ periodMonth, periodYear, workingDays = 22 }) {
    return apiRequest('/payroll/preview', {
      method: 'POST',
      body: JSON.stringify({ periodMonth, periodYear, workingDays }),
    });
  },

  async downloadPayslipPdf(payslipId, filename = `payslip-${payslipId}.pdf`) {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/payroll/payslips/${payslipId}/pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to download payslip PDF');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  // AI Assistant
  getAiStatus() {
    return apiRequest('/ai/status');
  },

  askAi(prompt, role = 'guest') {
    return apiRequest('/ai/assist', {
      method: 'POST',
      body: JSON.stringify({ prompt, role }),
    });
  },
};
