import React, { useState } from 'react';
import { tables } from '../utils/helpers.js';

export default function BillingSystem({ stock, menuItems, onGenerateBill }) {
  const [selectedTable, setSelectedTable] = useState('');
  const [billItems, setBillItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const addItemToBill = (menuItem) => {
    setBillItems((prev) => {
      const existing = prev.find((i) => i.id === menuItem.id);
      if (existing) {
        return prev.map((i) => (i.id === menuItem.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...menuItem, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setBillItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const subtotal = billItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const generateBill = async () => {
    if (!selectedTable) return alert('Please select a table');
    if (billItems.length === 0) return alert('Please add items to bill');

    const projected = new Map(stock.map((s) => [s.id, s.stock]));
    let stockWarning = false;

    billItems.forEach((billItem) => {
      billItem.ingredients.forEach((ing) => {
        if (projected.has(ing.id)) {
          const next = projected.get(ing.id) - ing.qty * billItem.qty;
          projected.set(ing.id, next);
          if (next < 0) stockWarning = true;
        }
      });
    });

    if (stockWarning) {
      const confirm = window.confirm(
        'Warning: This order will bring some ingredients below 0. Continue anyway?'
      );
      if (!confirm) return;
    }

    setSubmitting(true);
    try {
      await onGenerateBill({
        table: selectedTable,
        items: billItems.map((i) => ({ id: i.id, qty: i.qty }))
      });
      setBillItems([]);
      setSelectedTable('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="main-content">
      <div className="header">
        <h1 className="header-title">Billing System</h1>
        <p className="header-subtitle">
          Create table orders, auto-deduct inventory, and send WhatsApp text receipt
        </p>
      </div>

      <div className="billing-layout">
        <div className="card">
          <div className="card-title">Menu Dishes</div>
          <div className="menu-grid">
            {menuItems.map((item) => (
              <div className="menu-item" key={item.id} onClick={() => addItemToBill(item)}>
                <h4>{item.name}</h4>
                <p>₹{item.price.toFixed(2)}</p>
                <div className="menu-ingredients">
                  {item.ingredients.length} ingredients uses stock
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card bill-summary">
          <div className="card-title">Current Table Bill</div>

          <div className="form-group">
            <label>Select Table</label>
            <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)}>
              <option value="">-- Choose Table --</option>
              {tables.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="bill-items">
            {billItems.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: '40px' }}>
                No items added yet
              </p>
            ) : (
              billItems.map((item) => (
                <div className="bill-item-row" key={item.id}>
                  <div className="bill-item-name">{item.name}</div>
                  <div className="bill-item-qty">
                    <button className="qty-btn" onClick={() => updateQty(item.id, -1)}>
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>
                      +
                    </button>
                  </div>
                  <div className="bill-item-price">₹{(item.price * item.qty).toFixed(2)}</div>
                </div>
              ))
            )}
          </div>

          <div className="bill-totals">
            <div className="bill-total-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="bill-total-row">
              <span>Tax (8%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="bill-total-row grand-total">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={generateBill}
            disabled={billItems.length === 0 || submitting}
          >
            <i className="fa-solid fa-receipt"></i>
            {submitting ? 'Processing...' : 'Generate Bill & Dispatch WhatsApp'}
          </button>
        </div>
      </div>
    </div>
  );
}
