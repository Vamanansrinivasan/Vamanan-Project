import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  fetchBillsWithItems,
  fetchMenuWithIngredients,
  getActiveWhatsAppPhone,
  parseTags
} from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [stockRows] = await pool.query(
      'SELECT id, name, stock, unit, threshold FROM ingredients ORDER BY created_at ASC, id ASC'
    );
    const menuItems = await fetchMenuWithIngredients(pool);
    const history = await fetchBillsWithItems(pool);

    const [employeeRows] = await pool.query(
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

    const [logRows] = await pool.query(
      `SELECT id, module, title, description, tags_json, display_time AS timestamp, raw_text AS rawText
       FROM summary_logs
       ORDER BY created_at DESC, id DESC`
    );

    const [dispatchRows] = await pool.query(
      `SELECT id, title, message_text AS text, phone, status, display_time AS timestamp
       FROM whatsapp_dispatches
       ORDER BY created_at DESC, id DESC`
    );

    const whatsappPhone = await getActiveWhatsAppPhone(pool);

    res.json({
      whatsappPhone,
      stock: stockRows.map((i) => ({
        ...i,
        stock: Number(i.stock),
        threshold: Number(i.threshold)
      })),
      menuItems,
      history,
      employees: employeeRows.map((e) => ({
        ...e,
        baseSalary: Number(e.baseSalary)
      })),
      attendance,
      summaryLog: logRows.map((row) => ({
        id: row.id,
        module: row.module,
        title: row.title,
        description: row.description,
        tags: parseTags(row.tags_json),
        timestamp: row.timestamp,
        rawText: row.rawText
      })),
      whatsappDispatches: dispatchRows
    });
  })
);

export default router;
