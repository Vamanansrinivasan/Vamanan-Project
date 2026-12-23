import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getActiveWhatsAppPhone, recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [[totals]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS totalRevenue,
              COALESCE(SUM(labor_cost), 0) AS totalLabor,
              COUNT(*) AS billCount
       FROM bills`
    );

    const [dailyRows] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day,
              COALESCE(SUM(total), 0) AS revenue
       FROM bills
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
       ORDER BY day ASC`
    );

    const revenue = Number(totals.totalRevenue);
    const labor = Number(totals.totalLabor);

    res.json({
      totalRevenue: revenue,
      totalLabor: labor,
      grossProfit: revenue - labor,
      billCount: Number(totals.billCount),
      dailyRevenue: dailyRows.map((r) => ({ day: r.day, revenue: Number(r.revenue) }))
    });
  })
);

router.post(
  '/dispatch',
  asyncHandler(async (req, res) => {
    const { totalRevenue = 0, totalLabor = 0, ingredientUsageCount = 0 } = req.body || {};
    const rev = Number(totalRevenue);
    const labor = Number(totalLabor);
    const profit = rev - labor;
    const margin = rev > 0 ? ((profit / rev) * 100).toFixed(1) : '0';
    const whatsappPhone = await getActiveWhatsAppPhone(pool);

    const waText =
      `📊 *[SmartStock Daily Financial Brief]*\n` +
      `📅 Date: ${new Date().toLocaleDateString()}\n` +
      `💰 Total Revenue: ₹${rev.toFixed(2)}\n` +
      `🛠 Labor Expenses: -₹${labor.toFixed(2)}\n` +
      `📈 Est. Gross Profit: *₹${profit.toFixed(2)}* (${margin}% margin)\n` +
      `🥣 Ingredients Depleted: ${ingredientUsageCount} categories\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `_Dispatched to owner at ${whatsappPhone}_`;

    const event = await recordSummaryEvent(pool, {
      module: 'ANALYSIS',
      title: 'Daily Financial Analysis Briefing',
      description: `Consolidated daily financials: Revenue ₹${rev.toFixed(2)}, Gross Profit ₹${profit.toFixed(2)}, Labor ₹${labor.toFixed(2)}.`,
      tags: [`Rev ₹${rev.toFixed(2)}`, `Profit ₹${profit.toFixed(2)}`, `${margin}% Margin`],
      rawText: waText,
      phone: whatsappPhone
    });

    res.status(201).json(event);
  })
);

export default router;
