-- SmartStock Restaurant OS - Initial Seed Data

INSERT IGNORE INTO settings (setting_key, setting_value) VALUES
  ('whatsapp_phone', '+91 9876543210');

INSERT IGNORE INTO ingredients (id, name, stock, unit, threshold) VALUES
  ('i1', 'Burger Buns', 150, 'pcs', 50),
  ('i2', 'Beef Patties', 120, 'pcs', 40),
  ('i3', 'Lettuce', 5000, 'g', 1000),
  ('i4', 'Tomatoes', 4500, 'g', 1500),
  ('i5', 'Cheese Slices', 200, 'pcs', 50),
  ('i6', 'Potatoes (Fries)', 20000, 'g', 5000),
  ('i7', 'Cooking Oil', 15000, 'ml', 3000),
  ('i8', 'Pizza Dough', 80, 'pcs', 20),
  ('i9', 'Tomato Sauce', 8000, 'ml', 2000),
  ('i10', 'Mozzarella', 6000, 'g', 1500);

INSERT IGNORE INTO menu_items (id, name, price, prep_time) VALUES
  ('m1', 'Classic Burger', 999.00, 10),
  ('m2', 'Double Cheese Burger', 1299.00, 12),
  ('m3', 'French Fries', 399.00, 5),
  ('m4', 'Margherita Pizza', 1199.00, 15);

INSERT IGNORE INTO menu_item_ingredients (menu_item_id, ingredient_id, qty) VALUES
  ('m1', 'i1', 1), ('m1', 'i2', 1), ('m1', 'i3', 30), ('m1', 'i4', 40), ('m1', 'i5', 1),
  ('m2', 'i1', 1), ('m2', 'i2', 2), ('m2', 'i3', 30), ('m2', 'i4', 40), ('m2', 'i5', 2),
  ('m3', 'i6', 200), ('m3', 'i7', 50),
  ('m4', 'i8', 1), ('m4', 'i9', 100), ('m4', 'i10', 150);

INSERT IGNORE INTO employees (id, name, role, base_salary) VALUES
  ('e1', 'John Doe', 'Head Chef', 30000.00),
  ('e2', 'Jane Smith', 'Lead Waiter', 15000.00),
  ('e3', 'Rahul Sharma', 'Kitchen Asst.', 18000.00);

INSERT IGNORE INTO attendance (employee_id, attendance_date, status, overtime_hours) VALUES
  ('e1', CURDATE(), 'present', 2),
  ('e2', CURDATE(), 'present', 0),
  ('e3', CURDATE(), 'present', 1);

INSERT IGNORE INTO bills (id, table_name, subtotal, tax, total, labor_cost, created_at) VALUES
  ('b-init-1', 'Table 4', 2397.00, 191.72, 2588.72, 37.50, DATE_SUB(NOW(), INTERVAL 120 MINUTE)),
  ('b-init-2', 'Table 2', 1199.00, 95.92, 1294.92, 22.50, DATE_SUB(NOW(), INTERVAL 60 MINUTE));

INSERT INTO bill_items (bill_id, menu_item_id, item_name, unit_price, qty) VALUES
  ('b-init-1', 'm1', 'Classic Burger', 999.00, 2),
  ('b-init-1', 'm3', 'French Fries', 399.00, 1),
  ('b-init-2', 'm4', 'Margherita Pizza', 1199.00, 1);

INSERT IGNORE INTO summary_logs (id, module, title, description, tags_json, display_time, raw_text, created_at) VALUES
  (
    'log-1',
    'BILLING',
    'Bill Completed - Table 4',
    'Order for 2x Classic Burger, 1x French Fries completed. Total: ₹2,588.72. Stock auto-deducted.',
    JSON_ARRAY('Table 4', '₹2,588.72', '2 Items'),
    DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 120 MINUTE), '%h:%i %p'),
    '🧾 *[BILLING]* Table 4: Bill of ₹2,588.72 generated (2x Classic Burger, 1x French Fries). Stock deducted.',
    DATE_SUB(NOW(), INTERVAL 120 MINUTE)
  ),
  (
    'log-2',
    'ERP',
    'Shift Attendance Marked - John Doe',
    'John Doe (Head Chef) marked Present with 2 hours overtime logged.',
    JSON_ARRAY('John Doe', 'Present', '+2 hrs OT'),
    DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 108 MINUTE), '%h:%i %p'),
    '👥 *[ERP]* John Doe (Head Chef) marked Present (+2 OT hrs). Dynamic payroll updated.',
    DATE_SUB(NOW(), INTERVAL 108 MINUTE)
  ),
  (
    'log-3',
    'INVENTORY',
    'Initial Stock Audit & Calibration',
    'Verified 10 core inventory items with auto-replenishment threshold monitors.',
    JSON_ARRAY('10 Items', 'Stock Healthy', 'Automated'),
    DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 90 MINUTE), '%h:%i %p'),
    '📦 *[INVENTORY]* Stock audit calibrated: 10 tracked ingredients initialized.',
    DATE_SUB(NOW(), INTERVAL 90 MINUTE)
  ),
  (
    'log-4',
    'BILLING',
    'Bill Completed - Table 2',
    'Order for 1x Margherita Pizza completed. Total: ₹1,294.92. Stock auto-deducted.',
    JSON_ARRAY('Table 2', '₹1,294.92', '1 Item'),
    DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 60 MINUTE), '%h:%i %p'),
    '🧾 *[BILLING]* Table 2: Bill of ₹1,294.92 generated (1x Margherita Pizza). Stock deducted.',
    DATE_SUB(NOW(), INTERVAL 60 MINUTE)
  ),
  (
    'log-5',
    'ANALYSIS',
    'Mid-Day Operational Snapshot',
    'Total revenue reached ₹3,883.64 with estimated direct labor costs at ₹60.00. High margins maintained.',
    JSON_ARRAY('Revenue ₹3,883.64', 'Gross Margin 98%'),
    DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 30 MINUTE), '%h:%i %p'),
    '📊 *[ANALYSIS]* Mid-day snapshot: Total Revenue ₹3,883.64, Labor ₹60.00, Gross Profit ₹3,823.64.',
    DATE_SUB(NOW(), INTERVAL 30 MINUTE)
  );
