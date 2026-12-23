import React from 'react';

export default function Sidebar({
  currentView,
  setCurrentView,
  summaryCount,
  whatsappPhone,
  onOpenDispatchCenter
}) {
  return (
    <div className="sidebar">
      <div className="logo-container">
        <i className="fa-solid fa-boxes-stacked logo-icon"></i>
        <div>
          <span className="logo-text">SmartStock</span>
          <div style={{ fontSize: '11px', color: 'var(--text-light)', fontWeight: 500 }}>
            Restaurant OS
          </div>
        </div>
      </div>

      <div
        className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
        onClick={() => setCurrentView('dashboard')}
      >
        <i className="fa-solid fa-chart-pie nav-icon"></i> Dashboard (Main)
      </div>

      <div
        className={`nav-item ${currentView === 'summary' ? 'active' : ''}`}
        onClick={() => setCurrentView('summary')}
      >
        <i className="fa-solid fa-clipboard-list nav-icon"></i> Summary Hub
        {summaryCount > 0 && <span className="nav-badge">{summaryCount}</span>}
      </div>

      <div
        className={`nav-item ${currentView === 'billing' ? 'active' : ''}`}
        onClick={() => setCurrentView('billing')}
      >
        <i className="fa-solid fa-cash-register nav-icon"></i> Billing System
      </div>

      <div
        className={`nav-item ${currentView === 'analysis' ? 'active' : ''}`}
        onClick={() => setCurrentView('analysis')}
      >
        <i className="fa-solid fa-chart-line nav-icon"></i> Daily Analysis
      </div>

      <div
        style={{
          margin: '16px 24px 8px 24px',
          fontSize: '11px',
          fontWeight: '700',
          color: 'var(--text-light)',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}
      >
        Management
      </div>

      <div
        className={`nav-item ${currentView === 'management' ? 'active' : ''}`}
        onClick={() => setCurrentView('management')}
      >
        <i className="fa-solid fa-boxes-packing nav-icon"></i> Inventory &amp; Menu
      </div>

      <div
        className={`nav-item ${currentView === 'erp' ? 'active' : ''}`}
        onClick={() => setCurrentView('erp')}
      >
        <i className="fa-solid fa-users nav-icon"></i> Employee ERP
      </div>

      <div style={{ marginTop: 'auto', padding: '16px', borderTop: '1px solid var(--gray-200)' }}>
        <div
          onClick={onOpenDispatchCenter}
          style={{
            background: 'var(--wa-light)',
            borderRadius: '8px',
            padding: '10px 12px',
            cursor: 'pointer',
            border: '1px solid rgba(37, 211, 102, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <i
            className="fa-brands fa-whatsapp"
            style={{ color: 'var(--wa-dark-green)', fontSize: '20px' }}
          ></i>
          <div style={{ overflow: 'hidden' }}>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--wa-dark-green)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span className="pulse-dot"></span> WhatsApp Connected
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--gray-800)',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden'
              }}
            >
              {whatsappPhone || 'Not set'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
