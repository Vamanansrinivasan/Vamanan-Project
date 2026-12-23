import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [employees] = await pool.query(
      'SELECT id, name, role, base_salary AS baseSalary FROM employees ORDER BY created_at ASC, id ASC'
    );
    const [attendanceRows] = await pool.query(
      `SELECT employee_id, status, overtime_hours AS overtimeHours
       FROM attendance
       WHERE attendance_date = CURDATE()`
    );

    const attendance = {};
    for (const row of attendanceRows) {
      attendance[row.employee_id] = {
        status: row.status,
        overtimeHours: Number(row.overtimeHours)
      };
    }

    res.json({
      employees: employees.map((e) => ({ ...e, baseSalary: Number(e.baseSalary) })),
      attendance
    });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, role, baseSalary } = req.body || {};
    if (!name || !role || baseSalary === undefined || baseSalary === '') {
      return res.status(400).json({ error: 'Name, role, and base salary are required.' });
    }

    const numericSalary = Number(baseSalary);
    if (Number.isNaN(numericSalary) || numericSalary < 0) {
      return res.status(400).json({ error: 'Base salary must be a valid non-negative number.' });
    }

    const id = `e${Date.now()}`;
    const trimmedName = String(name).trim();
    const trimmedRole = String(role).trim();

    await pool.query(
      'INSERT INTO employees (id, name, role, base_salary) VALUES (?, ?, ?, ?)',
      [id, trimmedName, trimmedRole, numericSalary]
    );

    const employee = { id, name: trimmedName, role: trimmedRole, baseSalary: numericSalary };

    const waText =
      `👥 *[SmartStock New Staff]*\n` +
      `👤 Employee: *${employee.name}*\n` +
      `💼 Role: ${employee.role}\n` +
      `💵 Base Salary: ₹${employee.baseSalary.toLocaleString()}/mo`;

    const event = await recordSummaryEvent(pool, {
      module: 'ERP',
      title: `New Employee Enrolled - ${employee.name}`,
      description: `Registered ${employee.name} as ${employee.role} with base monthly salary ₹${employee.baseSalary.toLocaleString()}.`,
      tags: [employee.name, employee.role, `₹${employee.baseSalary}/mo`],
      rawText: waText
    });

    res.status(201).json({ employee, ...event });
  })
);

router.put(
  '/:id/attendance',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status = 'present', overtimeHours = 0 } = req.body || {};

    if (!['present', 'absent', 'none'].includes(status)) {
      return res.status(400).json({ error: 'Invalid attendance status.' });
    }

    const [empRows] = await pool.query(
      'SELECT id, name, role, base_salary AS baseSalary FROM employees WHERE id = ?',
      [id]
    );
    const emp = empRows[0];
    if (!emp) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    const numericOT = status === 'absent' ? 0 : Math.max(0, Number(overtimeHours) || 0);

    await pool.query(
      `INSERT INTO attendance (employee_id, attendance_date, status, overtime_hours)
       VALUES (?, CURDATE(), ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status), overtime_hours = VALUES(overtime_hours)`,
      [id, status, numericOT]
    );

    const waText =
      `👥 *[SmartStock ERP Attendance]*\n` +
      `👤 Employee: *${emp.name}* (${emp.role})\n` +
      `📋 Status: *${status.toUpperCase()}*\n` +
      `⏰ Overtime: ${numericOT > 0 ? `${numericOT} hours` : 'None'}\n` +
      `💰 Dynamic payroll adjusted.`;

    const event = await recordSummaryEvent(pool, {
      module: 'ERP',
      title: `Attendance: ${emp.name} (${status.toUpperCase()})`,
      description: `${emp.name} marked ${status}${numericOT > 0 ? ` with ${numericOT} hrs overtime` : ''}. Payroll calculations updated.`,
      tags: [emp.name, status, numericOT > 0 ? `+${numericOT}h OT` : 'Standard'],
      rawText: waText
    });

    res.json({
      employeeId: id,
      attendance: { status, overtimeHours: numericOT },
      ...event
    });
  })
);

export default router;
