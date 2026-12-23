import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      'SELECT id, name, stock, unit, threshold FROM ingredients ORDER BY created_at ASC, id ASC'
    );
    res.json(
      rows.map((i) => ({
        ...i,
        stock: Number(i.stock),
        threshold: Number(i.threshold)
      }))
    );
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, stock, unit = 'pcs', threshold } = req.body || {};
    if (!name || stock === undefined || stock === '' || threshold === undefined || threshold === '') {
      return res.status(400).json({ error: 'Name, initial stock, and threshold are required.' });
    }

    const numericStock = Number(stock);
    const numericThreshold = Number(threshold);
    if (Number.isNaN(numericStock) || Number.isNaN(numericThreshold)) {
      return res.status(400).json({ error: 'Stock and threshold must be valid numbers.' });
    }

    const id = `i${Date.now()}`;
    const trimmedName = String(name).trim();
    const trimmedUnit = String(unit).trim() || 'pcs';

    await pool.query(
      'INSERT INTO ingredients (id, name, stock, unit, threshold) VALUES (?, ?, ?, ?, ?)',
      [id, trimmedName, numericStock, trimmedUnit, numericThreshold]
    );

    const item = {
      id,
      name: trimmedName,
      stock: numericStock,
      unit: trimmedUnit,
      threshold: numericThreshold
    };

    const waText =
      `📦 *[SmartStock New Inventory]*\n` +
      `➕ Added: *${item.name}*\n` +
      `📊 Stock: ${item.stock} ${item.unit}\n` +
      `⚠️ Alert Threshold: ${item.threshold} ${item.unit}`;

    const event = await recordSummaryEvent(pool, {
      module: 'INVENTORY',
      title: `New Inventory Added - ${item.name}`,
      description: `Added ${item.name} with initial stock of ${item.stock} ${item.unit} and alert threshold ${item.threshold} ${item.unit}.`,
      tags: [item.name, `${item.stock} ${item.unit}`, 'Active'],
      rawText: waText
    });

    res.status(201).json({ item, ...event });
  })
);

router.post(
  '/:id/restock',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT id, name, stock, unit, threshold FROM ingredients WHERE id = ?',
      [id]
    );
    const existing = rows[0];
    if (!existing) {
      return res.status(404).json({ error: 'Ingredient not found.' });
    }

    const addAmount = req.body?.amount ? Number(req.body.amount) : Number(existing.threshold) * 2;
    const newStock = Number(existing.stock) + addAmount;

    await pool.query('UPDATE ingredients SET stock = ? WHERE id = ?', [newStock, id]);

    const item = {
      id: existing.id,
      name: existing.name,
      stock: newStock,
      unit: existing.unit,
      threshold: Number(existing.threshold)
    };

    const waText =
      `📦 *[SmartStock Restock Alert]*\n` +
      `✅ Restocked: *${item.name}*\n` +
      `📈 Added: +${addAmount} ${item.unit}\n` +
      `📊 New Level: ${item.stock} ${item.unit} (Healthy)`;

    const event = await recordSummaryEvent(pool, {
      module: 'INVENTORY',
      title: `Restocked ${item.name}`,
      description: `Added +${addAmount} ${item.unit} to stock. New balance: ${item.stock} ${item.unit}.`,
      tags: [item.name, `+${addAmount} ${item.unit}`, 'Healthy'],
      rawText: waText
    });

    res.json({ item, added: addAmount, ...event });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const [result] = await pool.query('DELETE FROM ingredients WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Ingredient not found.' });
    }
    res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
