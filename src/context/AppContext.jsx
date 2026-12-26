import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { backendApi, getAuthToken } from '../services/api';

const TASKS_STORAGE_KEY = 'paypulse_tasks_v2';
const BONUS_STORAGE_KEY = 'paypulse_bonuses_v2';
const THEME_STORAGE_KEY = 'paypulse_theme';
const UI_PREFS_STORAGE_KEY = 'paypulse_ui_prefs_v1';

const DEFAULT_UI_PREFS = {
  fontSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
  accent: 'indigo', // 'indigo' | 'violet' | 'sky' | 'emerald' | 'rose' | 'amber'
  backgroundStyle: 'aurora', // 'aurora' | 'pearl' | 'minimal'
  density: 'comfortable', // 'comfortable' | 'compact'
  reducedMotion: false,
};

const AppContext = createContext(null);

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapEmpStatus(status) {
  if (status === 'on_leave') return 'On Leave';
  if (status === 'inactive') return 'Inactive';
  return 'Active';
}

function toBackendEmpStatus(status) {
  if (status === 'On Leave') return 'on_leave';
  if (status === 'Inactive') return 'inactive';
  return 'active';
}

function mapAttStatus(status, notes = '') {
  if (status === 'late') return 'Late';
  if (status === 'half_day') return 'Half-Day';
  if (status === 'absent') return 'Absent';
  if (status === 'on_leave') {
    return notes?.toLowerCase().includes('unpaid') ? 'Unpaid Leave' : 'Paid Leave';
  }
  return 'Present';
}

function toBackendAttStatus(status) {
  if (status === 'Late') return 'late';
  if (status === 'Half-Day') return 'half_day';
  if (status === 'Absent') return 'absent';
  if (status === 'Paid Leave' || status === 'Unpaid Leave') return 'on_leave';
  return 'present';
}

function formatIsoTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function capStatus(s) {
  if (!s) return 'Pending';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-500',
  'from-pink-500 to-rose-500',
  'from-amber-500 to-orange-500',
];

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [loadingData, setLoadingData] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [rawEmployees, setRawEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [rawLeaves, setRawLeaves] = useState([]);
  const [rawAttendance, setRawAttendance] = useState([]);
  const [rawSalaries, setRawSalaries] = useState([]);
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [myPayslips, setMyPayslips] = useState([]);
  const [aiStatus, setAiStatus] = useState({ mode: 'rule-based-demo', providerLabel: 'PayPulse AI' });

  const [tasks, setTasks] = useState(() => loadJson(TASKS_STORAGE_KEY, []));
  const [bonusMap, setBonusMap] = useState(() => loadJson(BONUS_STORAGE_KEY, {}));
  const [activeCheckIn, setActiveCheckIn] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const [uiPrefs, setUiPrefs] = useState(() => ({
    ...DEFAULT_UI_PREFS,
    ...loadJson(UI_PREFS_STORAGE_KEY, {}),
  }));

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-font-size', uiPrefs.fontSize || 'md');
    root.setAttribute('data-accent', uiPrefs.accent || 'indigo');
    root.setAttribute('data-density', uiPrefs.density || 'comfortable');
    root.setAttribute('data-reduced-motion', String(Boolean(uiPrefs.reducedMotion)));
    if (uiPrefs.backgroundStyle !== 'minimal') root.classList.add('glass-surface');
    else root.classList.remove('glass-surface');
    try {
      localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(uiPrefs));
    } catch {
      // ignore
    }
  }, [uiPrefs]);

  const updateUiPrefs = (patch) => {
    setUiPrefs((prev) => ({ ...prev, ...patch }));
  };

  const resetUiPrefs = () => {
    setUiPrefs(DEFAULT_UI_PREFS);
    setTheme('light');
    showToast('Settings restored to defaults', 'info');
  };

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(BONUS_STORAGE_KEY, JSON.stringify(bonusMap));
    } catch {
      // ignore
    }
  }, [bonusMap]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const requestConfirm = ({ title, message, confirmLabel = 'Confirm', tone = 'danger', onConfirm }) => {
    setConfirmState({ title, message, confirmLabel, tone, onConfirm });
  };
  const closeConfirm = () => setConfirmState(null);

  // Role-Based Access Control (RBAC)
  const permissions = useMemo(() => {
    const role = currentUser?.roleKey ?? 'employee';
    return {
      isHR: role === 'hr',
      isManager: role === 'manager',
      isEmployee: role === 'employee',
      isPayroll: role === 'payroll',
      canManageEmployees: role === 'hr',
      canViewAllEmployees: role === 'hr' || role === 'manager' || role === 'payroll',
      canAccessLeave: role === 'hr' || role === 'manager' || role === 'employee',
      canApproveLeaves: role === 'hr' || role === 'manager',
      canAccessTasks: role === 'hr' || role === 'manager' || role === 'employee',
      canAssignTasks: role === 'hr' || role === 'manager',
      canAccessSalarySetup: role === 'hr' || role === 'payroll',
      canEditSalary: role === 'hr' || role === 'payroll',
      canAccessPayroll: role === 'hr' || role === 'payroll' || role === 'employee',
      canRunPayroll: role === 'hr' || role === 'payroll',
      canAddSampleAttendance: role === 'hr' || role === 'manager',
    };
  }, [currentUser]);

  // Fetch all authorized workspace data from backend
  const refreshAllData = useCallback(async (userObj) => {
    const u = userObj || currentUser;
    if (!u) return;
    setLoadingData(true);
    try {
      const role = u.roleKey;
      const canFetchSalaries = role === 'hr' || role === 'payroll';

      const [
        deptRes,
        empRes,
        attRes,
        ltRes,
        lrRes,
        salRes,
        runsRes,
        mySlipRes,
        aiRes,
      ] = await Promise.allSettled([
        backendApi.getDepartments(),
        backendApi.getEmployees(),
        backendApi.getAttendance(),
        backendApi.getLeaveTypes(),
        backendApi.getLeaveRequests(),
        canFetchSalaries ? backendApi.getSalaries() : Promise.resolve({ salaries: [] }),
        backendApi.getPayrollRuns(),
        backendApi.getMyPayslips(),
        backendApi.getAiStatus(),
      ]);

      if (deptRes.status === 'fulfilled') setDepartments(deptRes.value.departments || []);
      if (empRes.status === 'fulfilled') {
        const emps = empRes.value.employees || [];
        setRawEmployees(emps);
        // Seed one starter task if none exist yet so HR/Manager/Employee can test Agree/Disagree
        setTasks((prev) => {
          if (prev.length > 0 || emps.length === 0) return prev;
          const target = emps.find((e) => e.employeeCode === 'EMP-1004') || emps[0];
          return [
            {
              id: 'tsk-initial-1',
              title: 'Confirm December Shift & Attendance Records',
              description: 'Verify your December check-in logs before the monthly payroll preview is finalized.',
              assignedTo: target.id,
              assignedByName: 'Ananya Rao',
              assignedByRole: 'HR Admin',
              priority: 'Medium',
              dueDate: '2026-12-29',
              status: 'Pending',
              responseNote: '',
              createdAt: '2026-12-26',
            },
          ];
        });
      }
      if (attRes.status === 'fulfilled') {
        const attList = attRes.value.attendance || [];
        setRawAttendance(attList);
        // Detect if user has an open check-in today (checkIn set, checkOut null)
        const todayStr = new Date().toISOString().slice(0, 10);
        const openRow = attList.find(
          (a) => a.employeeId === u.employeeId && a.workDate === todayStr && a.checkIn && !a.checkOut
        );
        if (openRow) {
          setActiveCheckIn({
            employeeId: u.employeeId,
            startedAt: openRow.checkIn,
            workMode: openRow.notes?.includes('WFH') ? 'WFH' : 'WFO',
          });
        } else {
          setActiveCheckIn(null);
        }
      }
      if (ltRes.status === 'fulfilled') setLeaveTypes(ltRes.value.leaveTypes || []);
      if (lrRes.status === 'fulfilled') setRawLeaves(lrRes.value.leaveRequests || []);
      if (salRes.status === 'fulfilled') setRawSalaries(salRes.value.salaries || []);
      if (runsRes.status === 'fulfilled') setPayrollRuns(runsRes.value.payrollRuns || []);
      if (mySlipRes.status === 'fulfilled') setMyPayslips(mySlipRes.value.payslips || []);
      if (aiRes.status === 'fulfilled') setAiStatus(aiRes.value);
    } finally {
      setLoadingData(false);
    }
  }, [currentUser]);

  // Restore session on page reload if JWT exists
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setBootstrapping(false);
      return;
    }
    backendApi
      .me()
      .then(async (user) => {
        setCurrentUser(user);
        await refreshAllData(user);
      })
      .catch(() => {
        backendApi.logout();
        setCurrentUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, []);

  // Auth actions
  const loginWithEmail = async ({ email, password }) => {
    const { user } = await backendApi.login(email, password);
    setCurrentUser(user);
    setActiveTab('dashboard');
    await refreshAllData(user);
    showToast(`Signed in as ${user.name} (${user.role})`, 'success');
    return user;
  };

  const logout = () => {
    backendApi.logout();
    setCurrentUser(null);
    setRawEmployees([]);
    setRawAttendance([]);
    setRawLeaves([]);
    setRawSalaries([]);
    setPayrollRuns([]);
    setMyPayslips([]);
    setActiveCheckIn(null);
    setActiveTab('dashboard');
    showToast('Signed out successfully', 'info');
  };

  // Normalized leaves
  const leaves = useMemo(() => {
    return rawLeaves.map((l) => ({
      id: l.id,
      employeeId: l.employeeId,
      employeeName: l.employeeName,
      departmentName: l.departmentName,
      leaveTypeId: l.leaveTypeId,
      leaveTypeCode: l.leaveTypeCode,
      type: l.leaveTypeName,
      isPaidLeave: l.isPaidLeave,
      startDate: l.startDate,
      endDate: l.endDate,
      days: Number(l.totalDays),
      reason: l.reason,
      status: capStatus(l.status),
      appliedOn: l.createdAt ? l.createdAt.slice(0, 10) : '',
      reviewedBy: l.reviewedAt ? 'Reviewer' : null,
      reviewNote: l.reviewComment || '',
    }));
  }, [rawLeaves]);

  // Normalized employees with computed leave balances from backend leaveTypes + approved leaves
  const employees = useMemo(() => {
    return rawEmployees.map((e, idx) => {
      const balances = {};
      leaveTypes.forEach((lt) => {
        const used = leaves
          .filter(
            (l) =>
              l.employeeId === e.id &&
              l.leaveTypeId === lt.id &&
              l.status === 'Approved'
          )
          .reduce((sum, l) => sum + l.days, 0);
        balances[lt.name] = Math.max(0, lt.annualAllowanceDays - used);
        balances[lt.code] = Math.max(0, lt.annualAllowanceDays - used);
      });

      return {
        id: e.id,
        empCode: e.employeeCode,
        firstName: e.firstName,
        lastName: e.lastName,
        name: `${e.firstName} ${e.lastName}`,
        email: e.email,
        phone: e.phone,
        departmentId: e.departmentId,
        department: e.departmentName,
        designation: e.designation,
        status: mapEmpStatus(e.status),
        joinDate: e.hireDate,
        location: 'HQ',
        avatarBg: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
        leaveBalances: balances,
      };
    });
  }, [rawEmployees, leaveTypes, leaves]);

  // Normalized attendance
  const attendance = useMemo(() => {
    return rawAttendance.map((a) => ({
      id: a.id,
      employeeId: a.employeeId,
      employeeName: a.employeeName,
      date: a.workDate,
      status: mapAttStatus(a.status, a.notes || ''),
      checkIn: formatIsoTime(a.checkIn),
      checkOut: formatIsoTime(a.checkOut),
      hours: Number(a.hoursWorked || 0),
      workMode: a.notes?.includes('WFH') ? 'WFH' : a.checkIn ? 'WFO' : '—',
      notes: a.notes || '',
    }));
  }, [rawAttendance]);

  // Normalized salaries
  const salaries = useMemo(() => {
    return rawSalaries.map((s) => {
      const bonus = Number(bonusMap[s.employeeId] || 0);
      return {
        id: s.id,
        employeeId: s.employeeId,
        basicPay: Number(s.basicPay),
        allowances: Number(s.allowances),
        hra: Math.round(Number(s.allowances) * 0.6),
        transportAllowance: Math.round(Number(s.allowances) * 0.2),
        specialAllowance:
          Number(s.allowances) -
          Math.round(Number(s.allowances) * 0.6) -
          Math.round(Number(s.allowances) * 0.2),
        bonus,
        deductions: Number(s.deductions),
        taxDeduction: Math.round(Number(s.deductions) * 0.7),
        pfDeduction: Number(s.deductions) - Math.round(Number(s.deductions) * 0.7),
        currency: s.currency || 'USD',
        effectiveDate: s.effectiveDate,
      };
    });
  }, [rawSalaries, bonusMap]);

  // Normalized payroll rows from latest backend PayrollRun (or myPayslips for employee)
  const latestPayrollRun = payrollRuns[0] || null;
  const payrollRows = useMemo(() => {
    const sourceSlips =
      permissions.isEmployee && myPayslips.length > 0
        ? [myPayslips[0]]
        : latestPayrollRun?.payslips || [];

    return sourceSlips.map((s) => {
      const bonus = Number(bonusMap[s.employeeId] || 0);
      const monthName = new Date(Date.UTC(s.periodYear, s.periodMonth - 1, 1)).toLocaleDateString(
        'en-US',
        { month: 'long', year: 'numeric', timeZone: 'UTC' }
      );
      return {
        id: s.id,
        employeeId: s.employeeId,
        empCode: s.employeeCode,
        employeeName: s.employeeName,
        department: s.departmentName,
        designation: s.designation,
        month: monthName,
        periodMonth: s.periodMonth,
        periodYear: s.periodYear,
        basicPay: Number(s.basicPay),
        hra: Math.round(Number(s.allowances) * 0.6),
        transportAllowance: Math.round(Number(s.allowances) * 0.2),
        specialAllowance:
          Number(s.allowances) -
          Math.round(Number(s.allowances) * 0.6) -
          Math.round(Number(s.allowances) * 0.2),
        totalAllowances: Number(s.allowances),
        bonus,
        grossPay: Number(s.grossPay),
        taxDeduction: Math.round(Number(s.standardDeductions) * 0.7),
        pfDeduction:
          Number(s.standardDeductions) - Math.round(Number(s.standardDeductions) * 0.7),
        standardDeductions: Number(s.standardDeductions),
        unpaidLeaveDeduction: Number(s.unpaidLeaveDeduction),
        halfDayDeduction: 0,
        lateDeduction: 0,
        totalDeductions: Number(s.totalDeductions),
        netPay: Number(s.netPay),
        effectiveDate: s.generatedAt ? s.generatedAt.slice(0, 10) : '2026-12-01',
        disclaimer: s.disclaimer,
        stats: {
          presentDays: Number(s.presentDays),
          lateDays: 0,
          halfDays: 0,
          absentDays: Number(s.absentDays),
          approvedPaidLeaveDays: Number(s.paidLeaveDays),
          effectiveUnpaidDays: Number(s.unpaidLeaveDays),
          workingDaysInMonth: s.workingDays,
        },
      };
    });
  }, [latestPayrollRun, myPayslips, permissions.isEmployee, bonusMap]);

  // CRUD actions wired to backend
  const addEmployee = async (empData) => {
    try {
      const parts = empData.name.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ') || 'Staff';
      const dept =
        departments.find((d) => d.name === empData.department || d.id === Number(empData.departmentId)) ||
        departments[0];
      const empCode = empData.empCode?.trim() || `EMP-${1001 + rawEmployees.length + Math.floor(Math.random() * 90)}`;

      await backendApi.createEmployee({
        employeeCode: empCode,
        firstName,
        lastName,
        email: empData.email,
        phone: empData.phone,
        departmentId: dept?.id || 1,
        designation: empData.designation,
        status: toBackendEmpStatus(empData.status),
        hireDate: empData.joinDate || '2026-12-26',
      });
      await refreshAllData();
      showToast(`Added ${empData.name} (${empCode})`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to add employee', 'error');
    }
  };

  const updateEmployee = async (id, updates) => {
    try {
      const parts = updates.name.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ') || 'Staff';
      const dept =
        departments.find((d) => d.name === updates.department || d.id === Number(updates.departmentId)) ||
        departments[0];

      await backendApi.updateEmployee(id, {
        employeeCode: updates.empCode,
        firstName,
        lastName,
        email: updates.email,
        phone: updates.phone,
        departmentId: dept?.id,
        designation: updates.designation,
        status: toBackendEmpStatus(updates.status),
        hireDate: updates.joinDate,
      });
      await refreshAllData();
      showToast('Employee record updated', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update employee', 'error');
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await backendApi.deactivateEmployee(id);
      await refreshAllData();
      showToast('Employee deactivated', 'warning');
    } catch (err) {
      showToast(err.message || 'Failed to deactivate employee', 'error');
    }
  };

  // Attendance actions wired to backend
  const checkInNow = async (workMode = 'WFO') => {
    try {
      const { record } = await backendApi.checkIn({ notes: `${workMode} check-in` });
      setActiveCheckIn({
        employeeId: record.employeeId,
        startedAt: record.checkIn || new Date().toISOString(),
        workMode,
      });
      await refreshAllData();
      showToast(`Checked in (${workMode})`, 'success');
    } catch (err) {
      showToast(err.message || 'Check-in failed', 'error');
    }
  };

  const checkOutNow = async () => {
    try {
      await backendApi.checkOut({ notes: `${activeCheckIn?.workMode || 'WFO'} shift complete` });
      setActiveCheckIn(null);
      await refreshAllData();
      showToast('Checked out! Attendance saved to database.', 'success');
    } catch (err) {
      showToast(err.message || 'Check-out failed', 'error');
    }
  };

  const addAttendanceEntry = async (entry) => {
    try {
      const isLeaveOrAbsent = ['Paid Leave', 'Unpaid Leave', 'Absent'].includes(entry.status);
      const checkInIso =
        !isLeaveOrAbsent && entry.checkIn ? `${entry.date}T${entry.checkIn}:00.000Z` : null;
      const checkOutIso =
        !isLeaveOrAbsent && entry.checkOut ? `${entry.date}T${entry.checkOut}:00.000Z` : null;

      await backendApi.createAttendance({
        employeeId: Number(entry.employeeId),
        workDate: entry.date,
        checkIn: checkInIso,
        checkOut: checkOutIso,
        status: toBackendAttStatus(entry.status),
        notes: entry.status === 'Unpaid Leave' ? 'Unpaid Leave' : entry.workMode || 'Manual entry',
      });
      await refreshAllData();
      showToast('Attendance entry saved to database', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save attendance', 'error');
    }
  };

  // Leave actions wired to backend
  const submitLeaveRequest = async (req) => {
    try {
      await backendApi.createLeaveRequest({
        leaveTypeId: Number(req.leaveTypeId),
        startDate: req.startDate,
        endDate: req.endDate,
        reason: req.reason,
      });
      await refreshAllData();
      showToast('Leave request submitted', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit leave', 'error');
    }
  };

  const reviewLeaveRequest = async (leaveId, decision, reviewComment = '') => {
    try {
      await backendApi.reviewLeaveRequest(leaveId, {
        status: decision.toLowerCase(), // 'approved' | 'rejected'
        reviewComment: reviewComment || (decision === 'Approved' ? 'Approved' : 'Rejected'),
      });
      await refreshAllData();
      showToast(
        `Leave request ${decision.toLowerCase()}`,
        decision === 'Approved' ? 'success' : 'warning'
      );
    } catch (err) {
      showToast(err.message || 'Failed to review leave', 'error');
    }
  };

  // Salary Setup wired to backend
  const updateSalaryStructure = async (employeeId, updates) => {
    try {
      const totalAllowances =
        Number(updates.hra || 0) +
        Number(updates.transportAllowance || 0) +
        Number(updates.specialAllowance || 0) +
        Number(updates.bonus || 0);
      const totalDeductions =
        Number(updates.taxDeduction || 0) + Number(updates.pfDeduction || 0);

      await backendApi.saveSalary({
        employeeId: Number(employeeId),
        basicPay: Number(updates.basicPay || 0),
        allowances: totalAllowances,
        deductions: totalDeductions,
        currency: 'INR',
        effectiveDate: updates.effectiveDate || '2026-12-01',
      });

      setBonusMap((prev) => ({ ...prev, [employeeId]: Number(updates.bonus || 0) }));
      await refreshAllData();
      showToast('Salary structure saved to database', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update salary', 'error');
    }
  };

  // Generate Payroll Preview on backend
  const runPayrollPreview = async (periodMonth = 12, periodYear = 2026, workingDays = 22) => {
    try {
      await backendApi.generatePayrollPreview({ periodMonth, periodYear, workingDays });
      await refreshAllData();
      showToast(`Payroll preview generated for ${periodYear}-${String(periodMonth).padStart(2, '0')}`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate payroll preview', 'error');
    }
  };

  const downloadPayslipPdf = async (payslipRow) => {
    try {
      const fname = `payslip-${payslipRow.empCode}-${payslipRow.periodYear || 2026}-${String(
        payslipRow.periodMonth || 12
      ).padStart(2, '0')}.pdf`;
      await backendApi.downloadPayslipPdf(payslipRow.id, fname);
      showToast('Downloaded PDF payslip from server', 'success');
    } catch (err) {
      showToast(err.message || 'PDF download failed', 'error');
    }
  };

  // Tasks actions (HR & Manager assign; Employee agrees or disagrees)
  const assignTask = ({ title, description, assignedTo, priority, dueDate }) => {
    const empId = Number(assignedTo);
    const newTask = {
      id: `tsk-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      assignedTo: empId,
      assignedByName: currentUser?.name || 'HR Admin',
      assignedByRole: currentUser?.role || 'HR Admin',
      priority: priority || 'Medium',
      dueDate,
      status: 'Pending',
      responseNote: '',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTasks((prev) => [newTask, ...prev]);
    const targetEmp = employees.find((e) => e.id === empId);
    showToast(`Task assigned to ${targetEmp?.name || 'employee'}`, 'success');
  };

  const respondToTask = (taskId, decision, responseNote = '') => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: decision,
              responseNote:
                responseNote.trim() ||
                (decision === 'Agreed' ? 'Agreed and accepted.' : 'Disagreed with assignment.'),
            }
          : t
      )
    );
    showToast(
      decision === 'Agreed' ? 'You agreed to the task' : 'You disagreed with the task',
      decision === 'Agreed' ? 'success' : 'warning'
    );
  };

  // Dynamic Notifications
  const notifications = useMemo(() => {
    const items = [];
    const pendingLeaves = leaves.filter((l) => l.status === 'Pending');
    if (permissions.canApproveLeaves && pendingLeaves.length > 0) {
      pendingLeaves.forEach((l) => {
        items.push({
          id: `notif-pending-${l.id}`,
          title: `Pending Leave: ${l.employeeName}`,
          subtitle: `${l.type} (${l.days}d) • ${l.startDate}`,
          tab: 'leave',
          tone: 'amber',
        });
      });
    }
    if (currentUser?.employeeId && permissions.isEmployee) {
      const myPendingTasks = tasks.filter(
        (t) => t.assignedTo === currentUser.employeeId && t.status === 'Pending'
      );
      myPendingTasks.forEach((t) => {
        items.push({
          id: `notif-task-${t.id}`,
          title: `Task from ${t.assignedByRole}: ${t.title}`,
          subtitle: `Due ${t.dueDate} • Needs your response`,
          tab: 'tasks',
          tone: 'indigo',
        });
      });
    }
    if (permissions.canAccessPayroll) {
      items.push({
        id: 'notif-payroll',
        title: 'December 2026 Payroll Preview Ready',
        subtitle: 'Monthly statements available for review',
        tab: 'payroll',
        tone: 'indigo',
      });
    }
    return items;
  }, [leaves, permissions, currentUser, tasks]);

  const value = {
    currentUser,
    bootstrapping,
    loadingData,
    permissions,
    departments,
    employees,
    leaveTypes,
    salaries,
    leaves,
    attendance,
    tasks,
    payrollRuns,
    payrollRows,
    aiStatus,
    activeCheckIn,
    activeTab,
    setActiveTab,
    toasts,
    showToast,
    confirmState,
    requestConfirm,
    closeConfirm,
    notifications,
    aiDrawerOpen,
    setAiDrawerOpen,
    theme,
    toggleTheme,
    uiPrefs,
    updateUiPrefs,
    resetUiPrefs,
    loginWithEmail,
    logout,
    refreshAllData,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    checkInNow,
    checkOutNow,
    addAttendanceEntry,
    submitLeaveRequest,
    reviewLeaveRequest,
    assignTask,
    respondToTask,
    updateSalaryStructure,
    runPayrollPreview,
    downloadPayslipPdf,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
