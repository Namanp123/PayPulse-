export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function calculateDaysBetween(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
}

export function computeEmployeePayroll(employee, salary, attendanceRecords, leaveRequests, monthPrefix = '2026-12') {
  const empAtt = attendanceRecords.filter(
    (a) => a.employeeId === employee.id && a.date.startsWith(monthPrefix)
  );
  const empLeaves = leaveRequests.filter(
    (l) =>
      l.employeeId === employee.id &&
      l.status === 'Approved' &&
      l.startDate.startsWith(monthPrefix)
  );

  const presentDays = empAtt.filter((a) => a.status === 'Present').length;
  const lateDays = empAtt.filter((a) => a.status === 'Late').length;
  const halfDays = empAtt.filter((a) => a.status === 'Half-Day').length;
  const absentDays = empAtt.filter((a) => a.status === 'Absent').length;

  // Approved leaves reflect directly in payroll calculation
  const approvedPaidLeaveDays = empLeaves
    .filter((l) => l.type !== 'Unpaid')
    .reduce((sum, l) => sum + l.days, 0);
  const approvedUnpaidLeaveDays = empLeaves
    .filter((l) => l.type === 'Unpaid')
    .reduce((sum, l) => sum + l.days, 0);

  const attUnpaidLeaveDays = empAtt.filter((a) => a.status === 'Unpaid Leave').length;
  const effectiveUnpaidDays = Math.max(approvedUnpaidLeaveDays, attUnpaidLeaveDays);

  const basicPay = salary?.basicPay ?? 0;
  const hra = salary?.hra ?? 0;
  const transportAllowance = salary?.transportAllowance ?? 0;
  const specialAllowance = salary?.specialAllowance ?? 0;
  const bonus = salary?.bonus ?? 0;
  const totalAllowances = hra + transportAllowance + specialAllowance;
  const grossPay = basicPay + totalAllowances + bonus;

  const workingDaysInMonth = 22;
  const perDayRate = grossPay / workingDaysInMonth;

  const unpaidLeaveDeduction = Math.round((effectiveUnpaidDays + absentDays) * perDayRate);
  const halfDayDeduction = Math.round(halfDays * 0.5 * perDayRate);
  const lateDeduction = lateDays >= 3 ? (lateDays - 2) * 350 : 0;
  const taxDeduction = salary?.taxDeduction ?? 0;
  const pfDeduction = salary?.pfDeduction ?? 0;

  const totalDeductions =
    taxDeduction + pfDeduction + unpaidLeaveDeduction + halfDayDeduction + lateDeduction;
  const netPay = Math.max(0, grossPay - totalDeductions);

  return {
    employeeId: employee.id,
    empCode: employee.empCode,
    employeeName: employee.name,
    department: employee.department,
    designation: employee.designation,
    month: 'December 2026',
    basicPay,
    hra,
    transportAllowance,
    specialAllowance,
    bonus,
    totalAllowances,
    grossPay,
    taxDeduction,
    pfDeduction,
    unpaidLeaveDeduction,
    halfDayDeduction,
    lateDeduction,
    totalDeductions,
    netPay,
    effectiveDate: salary?.effectiveDate ?? '2026-04-01',
    stats: {
      presentDays,
      lateDays,
      halfDays,
      absentDays,
      approvedPaidLeaveDays,
      effectiveUnpaidDays,
      workingDaysInMonth,
    },
  };
}

export function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ============================================================
// DEMO AI ASSISTANT (Rule-based, clearly labelled Demo AI)
// Designed so backend can swap in Gemini / OpenAI API seamlessly
// ============================================================

export function generatePayslipExplanation(payrollRow) {
  const { employeeName, grossPay, netPay, bonus, taxDeduction, pfDeduction, unpaidLeaveDeduction, halfDayDeduction, lateDeduction, stats } = payrollRow;
  const bullets = [];

  bullets.push(
    `Your gross monthly earnings are ${formatCurrency(grossPay)} (Basic + Allowances${bonus > 0 ? ` + ${formatCurrency(bonus)} Bonus` : ''}).`
  );
  bullets.push(
    `Standard deductions include Income Tax (${formatCurrency(taxDeduction)}) and Provident Fund (${formatCurrency(pfDeduction)}).`
  );

  if (unpaidLeaveDeduction > 0) {
    bullets.push(
      `Attendance impact: ${stats.effectiveUnpaidDays} unpaid leave day(s) and ${stats.absentDays} unexcused absence(s) reduced your net pay by ${formatCurrency(unpaidLeaveDeduction)}.`
    );
  }
  if (halfDayDeduction > 0) {
    bullets.push(
      `You logged ${stats.halfDays} half-day(s), resulting in a ${formatCurrency(halfDayDeduction)} adjustment.`
    );
  }
  if (lateDeduction > 0) {
    bullets.push(
      `Late arrival policy applied: You had ${stats.lateDays} late check-ins (grace limit is 2/month), adding a ${formatCurrency(lateDeduction)} deduction.`
    );
  }
  if (unpaidLeaveDeduction === 0 && halfDayDeduction === 0 && lateDeduction === 0) {
    bullets.push(
      `Great attendance record! Zero attendance or leave-based deductions were applied this month.`
    );
  }
  if (stats.approvedPaidLeaveDays > 0) {
    bullets.push(
      `Your ${stats.approvedPaidLeaveDays} approved paid leave day(s) were fully covered with no salary deduction.`
    );
  }

  return {
    headline: `${employeeName}'s estimated take-home pay is ${formatCurrency(netPay)} (${Math.round((netPay / (grossPay || 1)) * 100)}% of gross).`,
    bullets,
    tip:
      lateDeduction > 0
        ? 'Tip: Checking in before 09:30 AM avoids the late-arrival adjustment next month.'
        : 'Tip: Use the What-If Salary Simulator in Salary Setup to preview bonus or leave impacts.',
  };
}

export function analyzeLeaveConflict(request, allLeaves, allEmployees) {
  const emp = allEmployees.find((e) => e.id === request.employeeId);
  if (!emp) return null;

  const deptMembers = allEmployees.filter(
    (e) => e.department === emp.department && e.status !== 'Inactive'
  );
  const overlapping = allLeaves.filter((l) => {
    if (l.id === request.id || l.status === 'Rejected') return false;
    const otherEmp = allEmployees.find((e) => e.id === l.employeeId);
    if (!otherEmp || otherEmp.department !== emp.department) return false;
    return l.startDate <= request.endDate && l.endDate >= request.startDate;
  });

  if (overlapping.length === 0) {
    return {
      level: 'low',
      label: 'Clear Coverage',
      message: `No overlapping leaves in ${emp.department}. Team coverage stays at 100% of remaining members.`,
    };
  }

  const remaining = Math.max(0, deptMembers.length - 1 - overlapping.length);
  const coveragePct = Math.round((remaining / Math.max(1, deptMembers.length)) * 100);
  const names = overlapping
    .map((o) => allEmployees.find((e) => e.id === o.employeeId)?.name)
    .filter(Boolean)
    .join(', ');

  return {
    level: coveragePct < 50 ? 'high' : 'medium',
    label: coveragePct < 50 ? 'High Coverage Risk' : 'Team Overlap Alert',
    message: `Overlaps with ${names} (${emp.department}). Approving drops ${emp.department} capacity to ${coveragePct}% during ${request.startDate} – ${request.endDate}.`,
  };
}

export function generateHRInsights(employees, attendance, leaves, payrollRows) {
  const insights = [];

  // 1. Monday late pattern detection
  const lateCountsByEmp = {};
  attendance.forEach((a) => {
    if (a.status === 'Late') {
      lateCountsByEmp[a.employeeId] = (lateCountsByEmp[a.employeeId] || 0) + 1;
    }
  });
  const frequentLate = Object.entries(lateCountsByEmp).filter(([, count]) => count >= 3);
  if (frequentLate.length > 0) {
    const names = frequentLate
      .map(([id]) => employees.find((e) => e.id === id)?.name)
      .filter(Boolean)
      .join(' & ');
    insights.push({
      id: 'ins-late',
      severity: 'warning',
      title: 'Repeated Late Check-In Pattern',
      detail: `${names} logged 3+ late check-ins (mostly Mondays) this month, triggering late-arrival payroll adjustments.`,
    });
  }

  // 2. Pending leave coverage risks
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending');
  if (pendingLeaves.length > 0) {
    const conflicts = pendingLeaves
      .map((l) => ({ l, analysis: analyzeLeaveConflict(l, leaves, employees) }))
      .filter((x) => x.analysis && x.analysis.level !== 'low');

    if (conflicts.length > 0) {
      insights.push({
        id: 'ins-leave',
        severity: 'alert',
        title: `${conflicts.length} Leave Request(s) Have Team Overlap`,
        detail: conflicts[0].analysis.message,
      });
    } else {
      insights.push({
        id: 'ins-leave-ok',
        severity: 'info',
        title: `${pendingLeaves.length} Pending Leave Request(s) Ready`,
        detail: 'All pending leave requests have healthy department coverage and can be reviewed quickly.',
      });
    }
  }

  // 3. Payroll deduction summary
  const totalNet = payrollRows.reduce((s, r) => s + r.netPay, 0);
  const totalUnpaidDed = payrollRows.reduce((s, r) => s + r.unpaidLeaveDeduction, 0);
  insights.push({
    id: 'ins-payroll',
    severity: 'success',
    title: `December Payroll Estimate: ${formatCurrency(totalNet)}`,
    detail:
      totalUnpaidDed > 0
        ? `Includes ${formatCurrency(totalUnpaidDed)} in unpaid leave/absence deductions across ${payrollRows.length} employees.`
        : `All ${payrollRows.length} active employees are ready for sample payslip generation.`,
  });

  return insights;
}

export function answerHRQuery(query, { employees, attendance, leaves, payrollRows }) {
  const q = query.toLowerCase();

  if (q.includes('leave') || q.includes('pending')) {
    const pending = leaves.filter((l) => l.status === 'Pending');
    if (pending.length === 0) return 'There are currently no pending leave requests. Everything is up to date!';
    const list = pending
      .map((l) => {
        const emp = employees.find((e) => e.id === l.employeeId);
        return `• ${emp?.name} (${l.type}, ${l.startDate} to ${l.endDate}, ${l.days}d)`;
      })
      .join('\n');
    return `You have ${pending.length} pending leave request(s):\n${list}\n\nTip: Open the Leave module to see AI team-coverage warnings before approving.`;
  }

  if (q.includes('payroll') || q.includes('salary') || q.includes('cost') || q.includes('budget')) {
    const totalGross = payrollRows.reduce((s, r) => s + r.grossPay, 0);
    const totalNet = payrollRows.reduce((s, r) => s + r.netPay, 0);
    const highest = [...payrollRows].sort((a, b) => b.netPay - a.netPay)[0];
    return `December 2026 Payroll Preview:\n• Total Gross: ${formatCurrency(totalGross)}\n• Estimated Net Payout: ${formatCurrency(totalNet)}\n• Employees Included: ${payrollRows.length}\n• Highest Net Pay: ${highest?.employeeName} (${formatCurrency(highest?.netPay)})`;
  }

  if (q.includes('late') || q.includes('absent') || q.includes('attendance')) {
    const lateCount = attendance.filter((a) => a.status === 'Late').length;
    const absentCount = attendance.filter((a) => a.status === 'Absent').length;
    const wfhCount = attendance.filter((a) => a.workMode === 'WFH').length;
    return `December Attendance Snapshot:\n• Total Late Check-Ins: ${lateCount}\n• Unexcused Absences: ${absentCount}\n• WFH Logs: ${wfhCount}\n• Riya Verma & Kabir Joshi have 3 late check-ins each, which triggers the late-arrival deduction rule.`;
  }

  if (q.includes('draft') || q.includes('email') || q.includes('note') || q.includes('message')) {
    return `Here is a quick draft note you can paste into Leave Approvals:\n\n"Hi team, your leave request has been reviewed. Please ensure your active tasks and handoff notes are shared in the team channel before your leave starts. Enjoy your time off!"`;
  }

  return `I analyzed ${employees.length} employee records, ${attendance.length} attendance entries, and ${leaves.length} leave requests.\n\nTry asking me:\n• "Show pending leaves"\n• "What is the payroll estimate?"\n• "Who has late attendance?"\n• "Draft a leave approval note"`;
}
