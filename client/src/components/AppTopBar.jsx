import React from 'react';

const TITLES = {
  dashboard: 'Main Page & Operations Dashboard',
  summary: 'Executive Summary Hub & Complete History',
  billing: 'Point of Sale & Billing System',
  analysis: 'Daily Financials & Ingredient Usage Analysis',
  management: 'Inventory Stocks & Menu Recipes',
  erp: 'Employee ERP & Dynamic Monthly Payroll'
};

export default function AppTopBar({
  currentView,
  whatsappPhone,
  onOpenDispatchCenter,
  onChangeNumber
}) {
  return (
    <div className="app-topbar">
      <div className="topbar-left">
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--gray-800)' }}>
          {TITLES[currentView] || 'SmartStock'}
        </h2>
      </div>
      <div className="topbar-right">
        <button
          className="whatsapp-pill-btn"
          onClick={onOpenDispatchCenter}
          title="Click to view WhatsApp Notification Center"
        >
          <span className="pulse-dot"></span>
          <i className="fa-brands fa-whatsapp"></i>
          <span>{whatsappPhone}</span>
        </button>

        <button
          className="btn-secondary-hero"
          style={{
            color: 'var(--gray-800)',
            borderColor: 'var(--gray-200)',
            background: 'var(--white)',
            padding: '6px 14px',
            fontSize: '12px'
          }}
          onClick={onChangeNumber}
          title="Change or re-enter WhatsApp phone number"
        >
          <i className="fa-solid fa-arrow-right-from-bracket"></i> Change Number
        </button>
      </div>
    </div>
  );
}
