import React, { useMemo } from 'react';

export default function Analysis({ history, menuItems, stock, onDispatchAnalysisWhatsApp }) {
  const totalRevenue = history.reduce((sum, bill) => sum + bill.total, 0);
  const totalLabor = history.reduce((sum, bill) => sum + bill.laborCost, 0);

  const ingredientUsage = useMemo(() => {
    const usage = {};
    history.forEach((bill) => {
      bill.items.forEach((item) => {
        const menuItem = menuItems.find((m) => m.id === item.id);
        if (menuItem) {
          menuItem.ingredients.forEach((ing) => {
            usage[ing.id] = (usage[ing.id] || 0) + ing.qty * item.qty;
          });
        }
      });
    });
    return usage;
  }, [history, menuItems]);

  const last7Days = useMemo(() => {
    const byDate = new Map();
    history.forEach((bill) => {
      const key = new Date(bill.timestamp).toISOString().slice(0, 10);
      byDate.set(key, (byDate.get(key) || 0) + bill.total);
    });

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        label: i === 0 ? 'Today' : d.toLocaleDateString([], { weekday: 'short' }),
        revenue: byDate.get(key) || 0
      });
    }
    const maxRev = Math.max(...days.map((d) => d.revenue), 5000);
    return days.map((d) => ({
      ...d,
      heightPercent: d.revenue > 0 ? Math.max(10, Math.min((d.revenue / maxRev) * 100, 100)) : 4
    }));
  }, [history]);

  return (
    <div className="main-content">
      <div
        className="header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <div>
          <h1 className="header-title">Day-by-Day Analysis</h1>
          <p className="header-subtitle">Performance, Usage, Costs, and Financial Audits</p>
        </div>
        <button
          className="btn-wa-hero"
          onClick={() => onDispatchAnalysisWhatsApp(totalRevenue, totalLabor, ingredientUsage)}
        >
          <i className="fa-brands fa-whatsapp"></i> Send Daily Analysis to WhatsApp
        </button>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Daily Financials</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--gray-100)',
                paddingBottom: '12px'
              }}
            >
              <span style={{ color: 'var(--text-light)' }}>Total Revenue</span>
              <span style={{ fontWeight: 600, fontSize: '18px' }}>₹{totalRevenue.toFixed(2)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--gray-100)',
                paddingBottom: '12px'
              }}
            >
              <span style={{ color: 'var(--text-light)' }}>Est. Direct Labor Cost</span>
              <span style={{ fontWeight: 600, fontSize: '18px', color: 'var(--danger)' }}>
                -₹{totalLabor.toFixed(2)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--gray-800)', fontWeight: 600 }}>
                Estimated Gross Profit
              </span>
              <span style={{ fontWeight: 700, fontSize: '20px', color: 'var(--success)' }}>
                ₹{(totalRevenue - totalLabor).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Revenue Chart (Last 7 Days)</div>
          <div className="chart-container">
            {last7Days.map((day, i) => (
              <div className="chart-bar-group" key={i} title={`₹${day.revenue.toFixed(2)}`}>
                <div className="chart-bar" style={{ height: '100%' }}>
                  <div className="chart-bar-fill" style={{ height: `${day.heightPercent}%` }}></div>
                </div>
                <div className="chart-label">{day.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Ingredient Usage (Today)</div>
        <table className="table">
          <thead>
            <tr>
              <th>Ingredient Name</th>
              <th>Amount Used today</th>
              <th>Impact</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(ingredientUsage).length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-light)' }}>
                  No ingredients used yet today
                </td>
              </tr>
            ) : (
              Object.keys(ingredientUsage).map((ingId) => (
                <tr key={ingId}>
                  <td>{stock.find((i) => i.id === ingId)?.name || ingId}</td>
                  <td style={{ fontWeight: 600 }}>
                    {ingredientUsage[ingId]} {stock.find((i) => i.id === ingId)?.unit}
                  </td>
                  <td>
                    <span className="badge">Deducted</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
