import pool from '../config/db.js';

export function formatShortTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatFullTime(date = new Date()) {
  return date.toLocaleTimeString();
}

export function parseTags(tagsJson) {
  if (!tagsJson) return [];
  if (Array.isArray(tagsJson)) return tagsJson;
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getActiveWhatsAppPhone(conn = pool) {
  const [rows] = await conn.query(
    'SELECT setting_value FROM settings WHERE setting_key = ?',
    ['whatsapp_phone']
  );
  return rows[0]?.setting_value || '+91 9876543210';
}

export async function recordSummaryEvent(connOrPool, eventData) {
  const now = new Date();
  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const dispatchId = `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const displayTime = formatShortTime(now);
  const dispatchTime = formatFullTime(now);
  const phone = eventData.phone || (await getActiveWhatsAppPhone(connOrPool));
  const tags = Array.isArray(eventData.tags) ? eventData.tags : [];
  const rawText = eventData.rawText || `${eventData.title}: ${eventData.description}`;

  await connOrPool.query(
    `INSERT INTO summary_logs (id, module, title, description, tags_json, display_time, raw_text)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [logId, eventData.module, eventData.title, eventData.description, JSON.stringify(tags), displayTime, rawText]
  );

  await connOrPool.query(
    `INSERT INTO whatsapp_dispatches (id, title, message_text, phone, status, display_time)
     VALUES (?, ?, ?, ?, 'Delivered', ?)`,
    [dispatchId, eventData.title, rawText, phone, dispatchTime]
  );

  return {
    log: {
      id: logId,
      module: eventData.module,
      title: eventData.title,
      description: eventData.description,
      tags,
      timestamp: displayTime,
      rawText
    },
    dispatch: {
      id: dispatchId,
      title: eventData.title,
      text: rawText,
      phone,
      timestamp: dispatchTime,
      status: 'Delivered'
    }
  };
}

export async function fetchMenuWithIngredients(conn = pool) {
  const [items] = await conn.query(
    'SELECT id, name, price, prep_time AS prepTime FROM menu_items ORDER BY created_at ASC, id ASC'
  );
  const [recipeRows] = await conn.query(
    `SELECT mii.menu_item_id, mii.ingredient_id AS id, mii.qty, i.name
     FROM menu_item_ingredients mii
     LEFT JOIN ingredients i ON i.id = mii.ingredient_id`
  );

  const byMenu = new Map();
  for (const row of recipeRows) {
    if (!byMenu.has(row.menu_item_id)) byMenu.set(row.menu_item_id, []);
    byMenu.get(row.menu_item_id).push({
      id: row.id,
      qty: Number(row.qty),
      name: row.name || row.id
    });
  }

  return items.map((item) => ({
    id: item.id,
    name: item.name,
    price: Number(item.price),
    prepTime: Number(item.prepTime),
    ingredients: byMenu.get(item.id) || []
  }));
}

export async function fetchBillsWithItems(conn = pool) {
  const [bills] = await conn.query(
    `SELECT id, table_name AS \`table\`, subtotal, tax, total, labor_cost AS laborCost, created_at AS timestamp
     FROM bills
     ORDER BY created_at DESC`
  );
  const [items] = await conn.query(
    `SELECT bill_id, menu_item_id AS id, item_name AS name, unit_price AS price, qty
     FROM bill_items
     ORDER BY id ASC`
  );

  const byBill = new Map();
  for (const item of items) {
    if (!byBill.has(item.bill_id)) byBill.set(item.bill_id, []);
    byBill.get(item.bill_id).push({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      qty: Number(item.qty)
    });
  }

  return bills.map((bill) => ({
    id: bill.id,
    table: bill.table,
    subtotal: Number(bill.subtotal),
    tax: Number(bill.tax),
    total: Number(bill.total),
    laborCost: Number(bill.laborCost),
    timestamp: new Date(bill.timestamp).toISOString(),
    items: byBill.get(bill.id) || []
  }));
}
