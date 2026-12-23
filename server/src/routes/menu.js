import { Router } from 'express';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { fetchMenuWithIngredients, recordSummaryEvent } from '../utils/logger.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const menuItems = await fetchMenuWithIngredients(pool);
    res.json(menuItems);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, price, prepTime, ingredients } = req.body || {};
    if (!name || price === undefined || prepTime === undefined) {
      return res.status(400).json({ error: 'Name, price, and prep time are required.' });
    }
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Add at least one ingredient to the menu item.' });
    }

    const id = `m${Date.now()}`;
    const trimmedName = String(name).trim();
    const numericPrice = Number(price);
    const numericPrepTime = Number(prepTime);

    // Aggregate duplicate ingredient entries in the same recipe
    const aggregated = new Map();
    for (const ing of ingredients) {
      const qty = Number(ing.qty);
      if (!ing.id || Number.isNaN(qty) || qty <= 0) continue;
      aggregated.set(ing.id, (aggregated.get(ing.id) || 0) + qty);
    }

    if (aggregated.size === 0) {
      return res.status(400).json({ error: 'Valid ingredient quantities are required.' });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        'INSERT INTO menu_items (id, name, price, prep_time) VALUES (?, ?, ?, ?)',
        [id, trimmedName, numericPrice, numericPrepTime]
      );

      for (const [ingredientId, qty] of aggregated.entries()) {
        await conn.query(
          'INSERT INTO menu_item_ingredients (menu_item_id, ingredient_id, qty) VALUES (?, ?, ?)',
          [id, ingredientId, qty]
        );
      }

      const [ingDetails] = await conn.query(
        `SELECT mii.ingredient_id AS id, mii.qty, i.name
         FROM menu_item_ingredients mii
         LEFT JOIN ingredients i ON i.id = mii.ingredient_id
         WHERE mii.menu_item_id = ?`,
        [id]
      );

      const item = {
        id,
        name: trimmedName,
        price: numericPrice,
        prepTime: numericPrepTime,
        ingredients: ingDetails.map((r) => ({ id: r.id, qty: Number(r.qty), name: r.name || r.id }))
      };

      const ingredientsSummary = item.ingredients
        .map((i) => `${i.name || i.id} (${i.qty})`)
        .join(', ');

      const waText =
        `🍽 *[SmartStock Menu Update]*\n` +
        `✨ New Dish: *${item.name}*\n` +
        `💰 Price: ₹${item.price.toFixed(2)}\n` +
        `⏱ Prep Time: ${item.prepTime} mins\n` +
        `🥣 Ingredients: ${ingredientsSummary}`;

      const event = await recordSummaryEvent(conn, {
        module: 'MENU',
        title: `New Dish Created - ${item.name}`,
        description: `Added to menu at ₹${item.price.toFixed(2)} (${item.prepTime} mins prep). Requires ${item.ingredients.length} ingredients.`,
        tags: [item.name, `₹${item.price.toFixed(2)}`, `${item.ingredients.length} Ing`],
        rawText: waText
      });

      await conn.commit();
      res.status(201).json({ item, ...event });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const [result] = await pool.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }
    res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
