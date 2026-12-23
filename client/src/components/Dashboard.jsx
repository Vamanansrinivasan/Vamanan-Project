import React from 'react';
import SummaryBlock from './SummaryBlock.jsx';

export default function Dashboard({
  stock,
  onQuickRestock,
  setCurrentView,
  summaryLog,
  history,
  employees,
  attendance,
  menuItems,
  whatsappPhone,
  dispatchesCount,
  onSendDailySummaryToWhatsApp
}) {
  const lowStockItems = stock.filter((item) => item.stock <= item.threshold);

  return (
    <div className="main-content">
      <div
        className="header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <div>
          <h1 className="header-title">Operations Dashboard</h1>
          <p className="header-subtitle">
            Live overview of your restaurant&apos;s inventory &amp; unified activity stream
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ width: 'auto', background: 'var(--gray-800)' }}
          onClick={() => setCurrentView('summary')}
        >
          <i className="fa-solid fa-clipboard-list"></i> View All {summaryLog.length} Summary Logs
        </button>
      </div>

      <div className="grid-3">
        <div className="card stat-card">
          <div className="stat-icon">
            <i className="fa-solid fa-cubes"></i>
          </div>
          <div className="stat-content">
            <h3>{stock.length}</h3>
            <p>Tracked Ingredients</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon warning">
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <div className="stat-content">
            <h3>{lowStockItems.length}</h3>
            <p>Items Low on Stock</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon success">
            <i className="fa-solid fa-check-circle"></i>
          </div>
          <div className="stat-content">
            <h3>{stock.length - lowStockItems.length}</h3>
            <p>Healthy Stock Items</p>
          </div>
        </div>
      </div>

      <SummaryBlock
        summaryLog={summaryLog}
        stock={stock}
        history={history}
        employees={employees}
        attendance={attendance}
        menuItems={menuItems}
        whatsappPhone={whatsappPhone}
        dispatchesCount={dispatchesCount}
        onSendDailySummaryToWhatsApp={onSendDailySummaryToWhatsApp}
        isEmbedded={true}
      />

      <div className="card">
        <div className="card-title">
          Current Inventory Health
          {lowStockItems.length > 0 && <span className="badge warning">Needs Attention</span>}
        </div>
        <div className="stock-list">
          {stock.map((item) => {
            const percent = Math.min((item.stock / (item.threshold * 3)) * 100, 100);
            const isCritical = item.stock <= item.threshold / 2;
            const isLow = item.stock <= item.threshold && !isCritical;

            return (
              <div className="stock-item" key={item.id}>
                <div className="stock-info">
                  <div className="stock-icon">
                    <i className="fa-solid fa-box"></i>
                  </div>
                  <div className="stock-details">
                    <h4>{item.name}</h4>
                    <p>
                      Min required: {item.threshold} {item.unit}
                    </p>
                  </div>
                </div>
                <div className="stock-info" style={{ gap: '16px' }}>
                  <div className="progress-container">
                    <div
                      className={`progress-bar ${
                        isCritical ? 'progress-critical' : isLow ? 'progress-low' : 'progress-good'
                      }`}
                      style={{ width: `${Math.max(percent, 5)}%` }}
                    ></div>
                  </div>
                  <div className="stock-amount" style={{ width: '80px', textAlign: 'right' }}>
                    {item.stock} {item.unit}
                  </div>

                  {item.stock <= item.threshold && (
                    <button
                      className="btn-primary"
                      style={{
                        width: 'auto',
                        padding: '6px 10px',
                        fontSize: '11px',
                        background: 'var(--success)'
                      }}
                      onClick={() => onQuickRestock(item.id)}
                      title="Quick restock & send WhatsApp alert"
                    >
                      <i className="fa-solid fa-plus"></i> Restock
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
