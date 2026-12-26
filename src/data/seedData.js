export const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Sales', 'HR', 'Finance'];

export const LEAVE_TYPES = [
  { id: 'Annual', label: 'Annual Leave', paid: true, defaultQuota: 15, color: '#3b82f6' },
  { id: 'Sick', label: 'Sick Leave', paid: true, defaultQuota: 10, color: '#10b981' },
  { id: 'Casual', label: 'Casual Leave', paid: true, defaultQuota: 7, color: '#8b5cf6' },
  { id: 'Unpaid', label: 'Unpaid Leave (LWP)', paid: false, defaultQuota: 30, color: '#ef4444' },
];

export const DEMO_ACCOUNTS = [
  {
    id: 'usr-hr',
    role: 'HR Admin',
    roleKey: 'hr',
    name: 'Priya Sharma',
    email: 'priya.hr@paypulse.demo',
    designation: 'Head of People Ops',
    department: 'HR',
    employeeId: 'emp-5',
    badgeColor: 'bg-violet-100 text-violet-700 border-violet-200',
    description: 'Full access to employees, attendance, leave overrides, salary setup & payroll.',
  },
  {
    id: 'usr-mgr',
    role: 'Manager',
    roleKey: 'manager',
    name: 'Arjun Mehta',
    email: 'arjun.mgr@paypulse.demo',
    designation: 'Engineering Manager',
    department: 'Engineering',
    employeeId: 'emp-2',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    description: 'Approve/reject team leaves, view attendance insights & manage department team.',
  },
  {
    id: 'usr-emp',
    role: 'Employee',
    roleKey: 'employee',
    name: 'Riya Verma',
    email: 'riya.emp@paypulse.demo',
    designation: 'Senior Frontend Engineer',
    department: 'Engineering',
    employeeId: 'emp-1',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    description: 'Check-in/out, apply for leave, view own salary structure & download payslip.',
  },
  {
    id: 'usr-pay',
    role: 'Payroll Officer',
    roleKey: 'payroll',
    name: 'Vikram Nair',
    email: 'vikram.pay@paypulse.demo',
    designation: 'Lead Payroll Specialist',
    department: 'Finance',
    employeeId: 'emp-6',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    description: 'Configure salary structures, simulate pay changes & run monthly payroll previews.',
  },
];

export const INITIAL_EMPLOYEES = [
  {
    id: 'emp-1',
    empCode: 'EMP-1001',
    name: 'Riya Verma',
    email: 'riya.emp@paypulse.demo',
    phone: '+91 98765 43210',
    department: 'Engineering',
    designation: 'Senior Frontend Engineer',
    status: 'Active',
    joinDate: '2024-03-15',
    location: 'Bengaluru',
    avatarBg: 'from-indigo-500 to-violet-500',
    leaveBalances: { Annual: 11, Sick: 8, Casual: 5, Unpaid: 30 },
  },
  {
    id: 'emp-2',
    empCode: 'EMP-1002',
    name: 'Arjun Mehta',
    email: 'arjun.mgr@paypulse.demo',
    phone: '+91 98765 43211',
    department: 'Engineering',
    designation: 'Engineering Manager',
    status: 'Active',
    joinDate: '2023-07-01',
    location: 'Bengaluru',
    avatarBg: 'from-blue-500 to-cyan-500',
    leaveBalances: { Annual: 13, Sick: 9, Casual: 6, Unpaid: 30 },
  },
  {
    id: 'emp-3',
    empCode: 'EMP-1003',
    name: 'Kabir Joshi',
    email: 'kabir.joshi@paypulse.demo',
    phone: '+91 98765 43212',
    department: 'Engineering',
    designation: 'Backend Engineer',
    status: 'Active',
    joinDate: '2024-06-10',
    location: 'Pune',
    avatarBg: 'from-emerald-500 to-teal-500',
    leaveBalances: { Annual: 9, Sick: 7, Casual: 4, Unpaid: 30 },
  },
  {
    id: 'emp-4',
    empCode: 'EMP-1004',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@paypulse.demo',
    phone: '+91 98765 43213',
    department: 'Design',
    designation: 'Product Designer',
    status: 'On Leave',
    joinDate: '2024-01-20',
    location: 'Mumbai',
    avatarBg: 'from-pink-500 to-rose-500',
    leaveBalances: { Annual: 10, Sick: 8, Casual: 3, Unpaid: 30 },
  },
  {
    id: 'emp-5',
    empCode: 'EMP-1005',
    name: 'Priya Sharma',
    email: 'priya.hr@paypulse.demo',
    phone: '+91 98765 43214',
    department: 'HR',
    designation: 'Head of People Ops',
    status: 'Active',
    joinDate: '2023-02-12',
    location: 'Bengaluru',
    avatarBg: 'from-violet-500 to-purple-500',
    leaveBalances: { Annual: 14, Sick: 10, Casual: 6, Unpaid: 30 },
  },
  {
    id: 'emp-6',
    empCode: 'EMP-1006',
    name: 'Vikram Nair',
    email: 'vikram.pay@paypulse.demo',
    phone: '+91 98765 43215',
    department: 'Finance',
    designation: 'Lead Payroll Specialist',
    status: 'Active',
    joinDate: '2023-09-05',
    location: 'Hyderabad',
    avatarBg: 'from-amber-500 to-orange-500',
    leaveBalances: { Annual: 12, Sick: 9, Casual: 5, Unpaid: 30 },
  },
  {
    id: 'emp-7',
    empCode: 'EMP-1007',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@paypulse.demo',
    phone: '+91 98765 43216',
    department: 'Product',
    designation: 'Product Manager',
    status: 'Active',
    joinDate: '2024-05-01',
    location: 'Bengaluru',
    avatarBg: 'from-sky-500 to-blue-500',
    leaveBalances: { Annual: 12, Sick: 7, Casual: 6, Unpaid: 30 },
  },
  {
    id: 'emp-8',
    empCode: 'EMP-1008',
    name: 'Rohan Deshmukh',
    email: 'rohan.d@paypulse.demo',
    phone: '+91 98765 43217',
    department: 'Sales',
    designation: 'Account Executive',
    status: 'Active',
    joinDate: '2024-08-18',
    location: 'Delhi NCR',
    avatarBg: 'from-teal-500 to-emerald-500',
    leaveBalances: { Annual: 14, Sick: 10, Casual: 4, Unpaid: 30 },
  },
];

export const INITIAL_SALARIES = [
  {
    employeeId: 'emp-1',
    basicPay: 55000,
    hra: 22000,
    transportAllowance: 4500,
    specialAllowance: 8500,
    bonus: 5000,
    taxDeduction: 7200,
    pfDeduction: 3600,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-2',
    basicPay: 80000,
    hra: 32000,
    transportAllowance: 6000,
    specialAllowance: 14000,
    bonus: 10000,
    taxDeduction: 14500,
    pfDeduction: 4800,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-3',
    basicPay: 48000,
    hra: 19200,
    transportAllowance: 4000,
    specialAllowance: 6800,
    bonus: 4000,
    taxDeduction: 5400,
    pfDeduction: 3200,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-4',
    basicPay: 50000,
    hra: 20000,
    transportAllowance: 4000,
    specialAllowance: 7000,
    bonus: 3500,
    taxDeduction: 6000,
    pfDeduction: 3300,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-5',
    basicPay: 72000,
    hra: 28800,
    transportAllowance: 5500,
    specialAllowance: 11700,
    bonus: 8000,
    taxDeduction: 11800,
    pfDeduction: 4500,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-6',
    basicPay: 60000,
    hra: 24000,
    transportAllowance: 5000,
    specialAllowance: 9000,
    bonus: 6000,
    taxDeduction: 8600,
    pfDeduction: 3800,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-7',
    basicPay: 68000,
    hra: 27200,
    transportAllowance: 5000,
    specialAllowance: 10800,
    bonus: 7500,
    taxDeduction: 10500,
    pfDeduction: 4200,
    effectiveDate: '2026-04-01',
  },
  {
    employeeId: 'emp-8',
    basicPay: 45000,
    hra: 18000,
    transportAllowance: 5500,
    specialAllowance: 6500,
    bonus: 6500,
    taxDeduction: 4800,
    pfDeduction: 3000,
    effectiveDate: '2026-04-01',
  },
];

export const INITIAL_TASKS = [
  {
    id: 'tsk-101',
    title: 'Complete Q4 Frontend Accessibility Audit',
    description: 'Verify keyboard navigation and contrast ratios across the attendance and payroll modules.',
    assignedTo: 'emp-1',
    assignedByName: 'Arjun Mehta',
    assignedByRole: 'Manager',
    priority: 'High',
    dueDate: '2026-12-29',
    status: 'Pending', // 'Pending' | 'Agreed' | 'Disagreed'
    responseNote: '',
    createdAt: '2026-12-24',
  },
  {
    id: 'tsk-102',
    title: 'Submit Year-End Investment Proof Documents',
    description: 'Upload tax declaration receipts before the December payroll lock.',
    assignedTo: 'emp-1',
    assignedByName: 'Priya Sharma',
    assignedByRole: 'HR Admin',
    priority: 'Medium',
    dueDate: '2026-12-30',
    status: 'Agreed',
    responseNote: 'Will upload all receipts by Dec 28.',
    createdAt: '2026-12-22',
  },
  {
    id: 'tsk-103',
    title: 'Lead Weekend Production Migration Window',
    description: 'Oversee Saturday 2 AM database failover test for the billing cluster.',
    assignedTo: 'emp-3',
    assignedByName: 'Arjun Mehta',
    assignedByRole: 'Manager',
    priority: 'High',
    dueDate: '2026-12-27',
    status: 'Disagreed',
    responseNote: 'Already on approved leave starting Dec 28; can hand over runbook on Friday instead.',
    createdAt: '2026-12-23',
  },
];

export const INITIAL_LEAVES = [
  {
    id: 'lv-101',
    employeeId: 'emp-1',
    type: 'Annual',
    startDate: '2026-12-28',
    endDate: '2026-12-30',
    days: 3,
    reason: 'Year-end family trip to Jaipur',
    status: 'Pending',
    appliedOn: '2026-12-22',
    reviewedBy: null,
    reviewNote: '',
  },
  {
    id: 'lv-102',
    employeeId: 'emp-3',
    type: 'Annual',
    startDate: '2026-12-28',
    endDate: '2026-12-29',
    days: 2,
    reason: 'Attending cousin wedding in Nashik',
    status: 'Approved',
    appliedOn: '2026-12-18',
    reviewedBy: 'Arjun Mehta',
    reviewNote: 'Handover completed with Riya.',
  },
  {
    id: 'lv-103',
    employeeId: 'emp-4',
    type: 'Sick',
    startDate: '2026-12-24',
    endDate: '2026-12-26',
    days: 3,
    reason: 'Recovering from seasonal flu',
    status: 'Approved',
    appliedOn: '2026-12-23',
    reviewedBy: 'Priya Sharma',
    reviewNote: 'Take care and rest well.',
  },
  {
    id: 'lv-104',
    employeeId: 'emp-8',
    type: 'Unpaid',
    startDate: '2026-12-14',
    endDate: '2026-12-15',
    days: 2,
    reason: 'Personal house relocation',
    status: 'Approved',
    appliedOn: '2026-12-10',
    reviewedBy: 'Priya Sharma',
    reviewNote: 'Approved as unpaid leave (LWP).',
  },
  {
    id: 'lv-105',
    employeeId: 'emp-7',
    type: 'Casual',
    startDate: '2026-12-29',
    endDate: '2026-12-30',
    days: 2,
    reason: 'Personal errands & bank work',
    status: 'Pending',
    appliedOn: '2026-12-24',
    reviewedBy: null,
    reviewNote: '',
  },
  {
    id: 'lv-106',
    employeeId: 'emp-3',
    type: 'Casual',
    startDate: '2026-12-08',
    endDate: '2026-12-08',
    days: 1,
    reason: 'Short notice personal request',
    status: 'Rejected',
    appliedOn: '2026-12-07',
    reviewedBy: 'Arjun Mehta',
    reviewNote: 'Critical release deployment scheduled on Dec 8.',
  },
];

// Generate realistic December 2026 attendance records up to Dec 25
function buildInitialAttendance() {
  const records = [];
  const empIds = INITIAL_EMPLOYEES.map((e) => e.id);

  for (let day = 1; day <= 25; day++) {
    const dateStr = `2026-12-${String(day).padStart(2, '0')}`;
    const dow = new Date(2026, 11, day).getDay(); // 0=Sun, 6=Sat
    if (dow === 0 || dow === 6) continue;

    empIds.forEach((empId, idx) => {
      let status = 'Present';
      let checkIn = '09:05';
      let checkOut = '18:10';
      let hours = 9.1;
      let workMode = (day + idx) % 3 === 0 ? 'WFH' : 'WFO';

      // Specific realistic patterns for AI Anomaly Insights & Payroll Demo
      if (empId === 'emp-1' && (day === 7 || day === 14 || day === 21)) {
        status = 'Late';
        checkIn = '10:22';
        checkOut = '18:30';
        hours = 8.1;
      } else if (empId === 'emp-1' && day === 11) {
        status = 'Half-Day';
        checkIn = '09:15';
        checkOut = '13:45';
        hours = 4.5;
      } else if (empId === 'emp-3' && (day === 7 || day === 14 || day === 21)) {
        status = 'Late';
        checkIn = '10:35';
        checkOut = '18:45';
        hours = 8.2;
      } else if (empId === 'emp-4' && (day === 24 || day === 25)) {
        status = 'Paid Leave';
        checkIn = '—';
        checkOut = '—';
        hours = 0;
        workMode = '—';
      } else if (empId === 'emp-8' && (day === 14 || day === 15)) {
        status = 'Unpaid Leave';
        checkIn = '—';
        checkOut = '—';
        hours = 0;
        workMode = '—';
      } else if (empId === 'emp-8' && day === 22) {
        status = 'Absent';
        checkIn = '—';
        checkOut = '—';
        hours = 0;
        workMode = '—';
      } else if (empId === 'emp-7' && day === 16) {
        status = 'Late';
        checkIn = '10:12';
        checkOut = '18:40';
        hours = 8.5;
      } else {
        const minIn = String((idx * 7 + day * 3) % 28).padStart(2, '0');
        const minOut = String((idx * 5 + day * 4) % 45).padStart(2, '0');
        checkIn = `09:${minIn}`;
        checkOut = `18:${minOut}`;
        hours = Number((8.6 + ((idx + day) % 10) * 0.1).toFixed(1));
      }

      records.push({
        id: `att-${empId}-${dateStr}`,
        employeeId: empId,
        date: dateStr,
        status,
        checkIn,
        checkOut,
        hours,
        workMode,
      });
    });
  }

  return records;
}

export const INITIAL_ATTENDANCE = buildInitialAttendance();
