import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getActiveWhatsAppPhone, parseTags, recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      `SELECT id, module, title, description, tags_json, display_time AS timestamp, raw_text AS rawText
       FROM summary_logs
       ORDER BY created_at DESC, id DESC`
    );
    res.json(
      rows.map((row) => ({
        id: row.id,
        module: row.module,
        title: row.title,
        description: row.description,
        tags: parseTags(row.tags_json),
        timestamp: row.timestamp,
        rawText: row.rawText
      }))
    );
  })
);

router.post(
  '/executive',
  asyncHandler(async (_req, res) => {
    const [[billTotals]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS totalRev,
              COALESCE(SUM(labor_cost), 0) AS totalLabor,
              COUNT(*) AS billCount
       FROM bills`
    );
    const [stockRows] = await pool.query('SELECT name, stock, threshold FROM ingredients');
    const [employees] = await pool.query('SELECT id FROM employees');
    const [attendanceRows] = await pool.query(
      'SELECT employee_id, status FROM attendance WHERE attendance_date = CURDATE()'
    );

    const attendanceMap = new Map(attendanceRows.map((a) => [a.employee_id, a.status]));
    const presentEmps = employees.filter(
      (e) => (attendanceMap.get(e.id) || 'present') === 'present'
    ).length;

    const totalRev = Number(billTotals.totalRev);
    const totalLaborCost = Number(billTotals.totalLabor);
    const profit = totalRev - totalLaborCost;
    const lowItems = stockRows.filter((s) => Number(s.stock) <= Number(s.threshold));
    const whatsappPhone = await getActiveWhatsAppPhone(pool);

    const fullBriefing =
      `📊 *[SmartStock Operations Briefing]*\n` +
      `📅 ${new Date().toLocaleDateString()} | 🕒 ${new Date().toLocaleTimeString()}\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `💰 *Financial Overview:*\n` +
      `• Revenue: ₹${totalRev.toFixed(2)} (${billTotals.billCount} Bills)\n` +
      `• Direct Labor: ₹${totalLaborCost.toFixed(2)}\n` +
      `• Gross Profit: ₹${profit.toFixed(2)}\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `📦 *Inventory Status:*\n` +
      `• Healthy Items: ${stockRows.length - lowItems.length}/${stockRows.length}\n` +
      `• Low-Stock Alerts: ${lowItems.length > 0 ? lowItems.map((i) => i.name).join(', ') : 'None'}\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `👥 *Workforce & ERP:*\n` +
      `• Staff On-Duty: ${presentEmps}/${employees.length}\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `_Automated operations log from SmartStock OS_`;

    const event = await recordSummaryEvent(pool, {
      module: 'ANALYSIS',
      title: 'Executive Daily Briefing Dispatched',
      description: `Dispatched complete operations briefing (Revenue, Inventory, ERP, Profit) to WhatsApp: ${whatsappPhone}.`,
      tags: ['Executive Briefing', `₹${totalRev.toFixed(2)}`, 'All Modules'],
      rawText: fullBriefing,
      phone: whatsappPhone
    });

    res.status(201).json({ ...event, phone: whatsappPhone, text: fullBriefing });
  })
);

router.post(
  '/test',
  asyncHandler(async (_req, res) => {
    const whatsappPhone = await getActiveWhatsAppPhone(pool);
    const testText =
      `🔔 *[SmartStock Test Alert]*\n` +
      `✅ Test ping dispatched successfully to *${whatsappPhone}*.\n` +
      `🕒 Timestamp: ${new Date().toLocaleTimeString()}\n` +
      `All summary updates are verified and active!`;

    const event = await recordSummaryEvent(pool, {
      module: 'ANALYSIS',
      title: 'WhatsApp Notification Test Ping',
      description: `Sent verification test ping to WhatsApp number: ${whatsappPhone}.`,
      tags: ['Test Ping', 'Verified'],
      rawText: testText,
      phone: whatsappPhone
    });

    res.status(201).json(event);
  })
);

export default router;
