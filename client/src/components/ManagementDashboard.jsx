import React, { useState } from 'react';

export default function ManagementDashboard({ stock, onAddStock, onAddMenu }) {
  const [newStock, setNewStock] = useState({ name: '', stock: '', unit: 'pcs', threshold: '' });
  const [newMenu, setNewMenu] = useState({ name: '', price: '', prepTime: '' });
  const [newMenuIngredients, setNewMenuIngredients] = useState([]);
  const [selIng, setSelIng] = useState('');
  const [selQty, setSelQty] = useState('');

  const addStock = async () => {
    if (!newStock.name || !newStock.stock || !newStock.threshold) return alert('Fill all fields');
    const created = await onAddStock({
      name: newStock.name,
      stock: Number(newStock.stock),
      unit: newStock.unit,
      threshold: Number(newStock.threshold)
    });
    if (created) {
      setNewStock({ name: '', stock: '', unit: 'pcs', threshold: '' });
    }
  };

  const addIngredientToNewMenu = () => {
    if (!selIng || !selQty) return;
    setNewMenuIngredients((prev) => [
      ...prev,
      { id: selIng, qty: Number(selQty), name: stock.find((s) => s.id === selIng)?.name }
    ]);
    setSelQty('');
  };

  const addMenu = async () => {
    if (!newMenu.name || !newMenu.price || !newMenu.prepTime) return alert('Fill all fields');
    if (newMenuIngredients.length === 0) return alert('Add at least one ingredient');

    const created = await onAddMenu({
      name: newMenu.name,
      price: Number(newMenu.price),
      prepTime: Number(newMenu.prepTime),
      ingredients: newMenuIngredients.map((i) => ({ id: i.id, qty: i.qty }))
    });
    if (created) {
      setNewMenu({ name: '', price: '', prepTime: '' });
      setNewMenuIngredients([]);
    }
  };

  return (
    <div className="main-content">
      <div className="header">
        <h1 className="header-title">Management</h1>
        <p className="header-subtitle">
          Add inventory ingredients and create menu recipes with automatic WhatsApp logging
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Add New Inventory Stock</div>
          <div className="form-group">
            <label>Ingredient Name</label>
            <input
              type="text"
              value={newStock.name}
              onChange={(e) => setNewStock({ ...newStock, name: e.target.value })}
              placeholder="e.g. Fresh Onions"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Initial Stock</label>
              <input
                type="number"
                value={newStock.stock}
                onChange={(e) => setNewStock({ ...newStock, stock: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <select
                value={newStock.unit}
                onChange={(e) => setNewStock({ ...newStock, unit: e.target.value })}
              >
                <option value="pcs">Pieces (pcs)</option>
                <option value="g">Grams (g)</option>
                <option value="ml">Milliliters (ml)</option>
                <option value="kg">Kilograms (kg)</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Low Stock Threshold (Alert limit)</label>
            <input
              type="number"
              value={newStock.threshold}
              onChange={(e) => setNewStock({ ...newStock, threshold: e.target.value })}
              placeholder="e.g. 50"
            />
          </div>
          <button className="btn-primary" onClick={addStock}>
            <i className="fa-solid fa-plus"></i> Add Inventory Item &amp; Alert WhatsApp
          </button>
        </div>

        <div className="card">
          <div className="card-title">Add New Menu Item</div>
          <div className="form-group">
            <label>Menu Item Name</label>
            <input
              type="text"
              value={newMenu.name}
              onChange={(e) => setNewMenu({ ...newMenu, name: e.target.value })}
              placeholder="e.g. Veggie Burger"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price (₹)</label>
              <input
                type="number"
                value={newMenu.price}
                onChange={(e) => setNewMenu({ ...newMenu, price: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Prep Time (mins) - Impacts Labor</label>
              <input
                type="number"
                value={newMenu.prepTime}
                onChange={(e) => setNewMenu({ ...newMenu, prepTime: e.target.value })}
                placeholder="10"
              />
            </div>
          </div>

          <div
            className="form-row"
            style={{
              alignItems: 'flex-end',
              marginTop: '16px',
              borderTop: '1px dashed var(--gray-200)',
              paddingTop: '16px'
            }}
          >
            <div className="form-group">
              <label>Ingredient</label>
              <select value={selIng} onChange={(e) => setSelIng(e.target.value)}>
                <option value="">-- Choose --</option>
                {stock.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.unit})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Qty per dish</label>
              <input
                type="number"
                value={selQty}
                onChange={(e) => setSelQty(e.target.value)}
                placeholder="0"
              />
            </div>
            <button className="btn-primary" style={{ width: 'auto' }} onClick={addIngredientToNewMenu}>
              Add
            </button>
          </div>

          {newMenuIngredients.length > 0 && (
            <div className="pill-list" style={{ marginBottom: '16px' }}>
              {newMenuIngredients.map((ing, idx) => (
                <div className="pill" key={idx}>
                  {ing.name} ({ing.qty})
                  <button
                    onClick={() =>
                      setNewMenuIngredients((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              ))}
            </div>
          )}

          <button className="btn-primary" onClick={addMenu} style={{ background: 'var(--success)' }}>
            <i className="fa-solid fa-utensils"></i> Create Menu Item &amp; WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
