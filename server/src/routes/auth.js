import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.post(
  '/whatsapp',
  asyncHandler(async (req, res) => {
    const { countryCode = '+91', number = '' } = req.body || {};
    const digits = String(number).replace(/\D/g, '');
    if (digits.length < 7) {
      return res.status(400).json({
        error: 'Please enter a valid WhatsApp mobile number (minimum 7-10 digits).'
      });
    }

    const fullPhone = `${String(countryCode).trim()} ${digits}`;

    await pool.query(
      `INSERT INTO settings (setting_key, setting_value)
       VALUES ('whatsapp_phone', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [fullPhone]
    );

    const welcomeText =
      `🚀 *[SmartStock OS Activated]*\n` +
      `Welcome! System opened with WhatsApp number: ${fullPhone}.\n` +
      `All live operational updates across Billing, Stock, Daily Analysis, and ERP are now dispatched to this chat.`;

    const { log, dispatch } = await recordSummaryEvent(pool, {
      module: 'ANALYSIS',
      title: 'System Access Granted via WhatsApp',
      description: `User authenticated with WhatsApp: ${fullPhone}. Operational alert routing initialized.`,
      tags: ['Connected', fullPhone],
      rawText: welcomeText,
      phone: fullPhone
    });

    res.json({ whatsappPhone: fullPhone, log, dispatch });
  })
);

export default router;
