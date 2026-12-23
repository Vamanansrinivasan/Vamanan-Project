import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { fetchBillsWithItems, recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const bills = await fetchBillsWithItems(pool);
    res.json(bills);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { table, items } = req.body || {};
    if (!table) return res.status(400).json({ error: 'Please select a table.' });
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Please add items to bill.' });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Fetch authoritative menu items + recipes
      const menuIds = items.map((i) => i.id);
      const [menuRows] = await conn.query(
        'SELECT id, name, price, prep_time AS prepTime FROM menu_items WHERE id IN (?)',
        [menuIds]
      );
      const menuMap = new Map(menuRows.map((m) => [m.id, m]));

      const [recipeRows] = await conn.query(
        'SELECT menu_item_id, ingredient_id, qty FROM menu_item_ingredients WHERE menu_item_id IN (?)',
        [menuIds]
      );
      const recipeMap = new Map();
      for (const r of recipeRows) {
        if (!recipeMap.has(r.menu_item_id)) recipeMap.set(r.menu_item_id, []);
        recipeMap.get(r.menu_item_id).push({ id: r.ingredient_id, qty: Number(r.qty) });
      }

      let subtotal = 0;
      let laborCost = 0;
      const deductions = new Map();
      const billItems = [];

      for (const reqItem of items) {
        const qty = Number(reqItem.qty);
        if (Number.isNaN(qty) || qty <= 0) continue;
        const menu = menuMap.get(reqItem.id);
        if (!menu) continue;

        subtotal += Number(menu.price) * qty;
        laborCost += Number(menu.prepTime) * 1.5;

        billItems.push({
          id: menu.id,
          name: menu.name,
          price: Number(menu.price),
          qty
        });

        for (const ing of recipeMap.get(menu.id) || []) {
          deductions.set(ing.id, (deductions.get(ing.id) || 0) + ing.qty * qty);
        }
      }

      if (billItems.length === 0) {
        await conn.rollback();
        return res.status(400).json({ error: 'No valid menu items found in bill.' });
      }

      const tax = Number((subtotal * 0.08).toFixed(2));
      const total = Number((subtotal + tax).toFixed(2));
      const billId = `b-${Date.now()}`;

      await conn.query(
        `INSERT INTO bills (id, table_name, subtotal, tax, total, labor_cost)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [billId, String(table), Number(subtotal.toFixed(2)), tax, total, Number(laborCost.toFixed(2))]
      );

      for (const bi of billItems) {
        await conn.query(
          `INSERT INTO bill_items (bill_id, menu_item_id, item_name, unit_price, qty)
           VALUES (?, ?, ?, ?, ?)`,
          [billId, bi.id, bi.name, bi.price, bi.qty]
        );
      }

      // Deduct stock and collect unique low-stock alerts
      const depletedItems = [];
      for (const [ingredientId, amount] of deductions.entries()) {
        await conn.query('UPDATE ingredients SET stock = stock - ? WHERE id = ?', [
          amount,
          ingredientId
        ]);
        const [ingRows] = await conn.query(
          'SELECT id, name, stock, unit, threshold FROM ingredients WHERE id = ?',
          [ingredientId]
        );
        const updatedIng = ingRows[0];
        if (updatedIng && Number(updatedIng.stock) <= Number(updatedIng.threshold)) {
          depletedItems.push({
            id: updatedIng.id,
            name: updatedIng.name,
            stock: Number(updatedIng.stock),
            unit: updatedIng.unit,
            threshold: Number(updatedIng.threshold)
          });
        }
      }

      const [stockRows] = await conn.query(
        'SELECT id, name, stock, unit, threshold FROM ingredients ORDER BY created_at ASC, id ASC'
      );

      const itemsListStr = billItems.map((i) => `${i.qty}x ${i.name}`).join(', ');
      const billWaText =
        `🧾 *[SmartStock Bill Alert]*\n` +
        `🍽 *Table:* ${table}\n` +
        `💰 *Total:* ₹${total.toFixed(2)}\n` +
        `📦 *Items:* ${itemsListStr}\n` +
        `⏱ *Labor Cost:* ₹${laborCost.toFixed(2)}\n` +
        `🕒 *Time:* ${new Date().toLocaleTimeString()}\n` +
        `_Stock auto-deducted successfully._`;

      const events = [];
      events.push(
        await recordSummaryEvent(conn, {
          module: 'BILLING',
          title: `Bill Completed - ${table}`,
          description: `Order total ₹${total.toFixed(2)} (${itemsListStr}). Direct labor cost: ₹${laborCost.toFixed(2)}.`,
          tags: [table, `₹${total.toFixed(2)}`, `${billItems.length} Items`],
          rawText: billWaText
        })
      );

      for (const item of depletedItems) {
        const alertText =
          `⚠️ *[SmartStock Stock Warning]*\n` +
          `🚨 Ingredient *${item.name}* dropped to *${item.stock} ${item.unit}*!\n` +
          `Min threshold is ${item.threshold} ${item.unit}.\n` +
          `_Replenishment required urgently._`;

        events.push(
          await recordSummaryEvent(conn, {
            module: 'ALERT',
            title: `Low Stock Warning: ${item.name}`,
            description: `Stock level dropped to ${item.stock} ${item.unit} (Threshold: ${item.threshold} ${item.unit}). Immediate replenishment advised.`,
            tags: [item.name, `${item.stock} ${item.unit}`, 'Critical'],
            rawText: alertText
          })
        );
      }

      await conn.commit();

      res.status(201).json({
        bill: {
          id: billId,
          table: String(table),
          subtotal: Number(subtotal.toFixed(2)),
          tax,
          total,
          laborCost: Number(laborCost.toFixed(2)),
          timestamp: new Date().toISOString(),
          items: billItems
        },
        stock: stockRows.map((i) => ({
          ...i,
          stock: Number(i.stock),
          threshold: Number(i.threshold)
        })),
        depletedItems,
        logs: events.map((e) => e.log),
        dispatches: events.map((e) => e.dispatch)
      });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  })
);

export default router;
