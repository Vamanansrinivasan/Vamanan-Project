import React, { useMemo, useState } from 'react';
import { getWhatsAppUrl, showToast } from '../utils/helpers.js';

export default function SummaryBlock({
  summaryLog,
  stock,
  history,
  employees,
  attendance,
  menuItems,
  whatsappPhone,
  dispatchesCount,
  onSendDailySummaryToWhatsApp,
  isEmbedded = false
}) {
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const totalRevenue = history.reduce((sum, b) => sum + b.total, 0);
  const totalLabor = history.reduce((sum, b) => sum + b.laborCost, 0);
  const grossProfit = totalRevenue - totalLabor;
  const lowStockItems = stock.filter((item) => item.stock <= item.threshold);

  const presentStaff = employees.filter((e) => {
    const att = attendance[e.id];
    return att ? att.status === 'present' : true;
  }).length;

  const totalOTHours = employees.reduce((sum, e) => {
    const att = attendance[e.id];
    return sum + (att && att.overtimeHours ? Number(att.overtimeHours) : 0);
  }, 0);

  const totalMonthlyPayroll = employees.reduce((s, e) => s + e.baseSalary, 0);

  const filteredLogs = useMemo(() => {
    return summaryLog.filter((log) => {
      const matchFilter = filter === 'ALL' || log.module === filter;
      const q = searchTerm.toLowerCase();
      const matchSearch =
        q === '' ||
        log.title.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        (log.tags && log.tags.some((t) => t.toLowerCase().includes(q)));
      return matchFilter && matchSearch;
    });
  }, [summaryLog, filter, searchTerm]);

  const handleCopyReport = () => {
    const text = [
      `📊 *SmartStock Operations Executive Summary*`,
      `WhatsApp Alerts Recipient: ${whatsappPhone}`,
      `Date: ${new Date().toLocaleString()}`,
      `-------------------------------------------`,
      `1. BILLING & REVENUE: ₹${totalRevenue.toFixed(2)} (${history.length} Bills completed)`,
      `2. DAILY ANALYSIS: Labor ₹${totalLabor.toFixed(2)} | Gross Profit ₹${grossProfit.toFixed(2)}`,
      `3. INVENTORY & MENU: ${stock.length - lowStockItems.length} Healthy, ${lowStockItems.length} Low, ${menuItems.length} Dishes`,
      `4. EMPLOYEE ERP: ${presentStaff}/${employees.length} Staff on Duty | OT: ${totalOTHours} hrs | Payroll: ₹${totalMonthlyPayroll}`,
      `-------------------------------------------`,
      `Latest Updates (${summaryLog.length} events logged):`,
      ...summaryLog.slice(0, 8).map((l, i) => `${i + 1}. [${l.module}] ${l.title} - ${l.description}`)
    ].join('\n');

    navigator.clipboard.writeText(text);
    showToast('Complete summary report copied to clipboard!');
  };

  const getIconClass = (module) => {
    switch (module) {
      case 'BILLING':
        return 'icon-billing fa-solid fa-receipt';
      case 'INVENTORY':
        return 'icon-inventory fa-solid fa-box';
      case 'MENU':
        return 'icon-menu fa-solid fa-utensils';
      case 'ERP':
        return 'icon-erp fa-solid fa-user-check';
      case 'ALERT':
        return 'icon-alert fa-solid fa-triangle-exclamation';
      case 'ANALYSIS':
        return 'icon-analysis fa-solid fa-chart-pie';
      default:
        return 'icon-billing fa-solid fa-bell';
    }
  };

  const getBadgeClass = (module) => {
    switch (module) {
      case 'BILLING':
        return 'badge-billing';
      case 'INVENTORY':
        return 'badge-inventory';
      case 'MENU':
        return 'badge-menu';
      case 'ERP':
        return 'badge-erp';
      case 'ALERT':
        return 'badge-alert';
      case 'ANALYSIS':
        return 'badge-analysis';
      default:
        return 'badge-billing';
    }
  };

  return (
    <div className="summary-container" style={{ marginBottom: isEmbedded ? '32px' : '0' }}>
      <div className="summary-hero-card">
        <div className="summary-hero-header">
          <div>
            <h1 className="summary-hero-title">
              <i className="fa-solid fa-clipboard-list" style={{ color: 'var(--wa-green)' }}></i>
              Operations Summary Block &amp; Unified History
            </h1>
            <p className="summary-hero-subtitle">
              Comprehensive real-time intelligence enhancing Dashboard, Billing System, Daily
              Analysis, Inventory &amp; Menu, and Employee ERP.
            </p>
          </div>

          <div className="summary-action-btns">
            <button className="btn-wa-hero" onClick={onSendDailySummaryToWhatsApp}>
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px' }}></i>
              Send Full Summary to WhatsApp
            </button>
            <button className="btn-secondary-hero" onClick={handleCopyReport}>
              <i className="fa-solid fa-copy"></i> Copy Report
            </button>
          </div>
        </div>

        <div className="summary-kpi-grid">
          <div className="summary-kpi-item">
            <div className="summary-kpi-label">
              <i className="fa-solid fa-receipt"></i> Billing Revenue
            </div>
            <div className="summary-kpi-value">₹{totalRevenue.toFixed(2)}</div>
            <div className="summary-kpi-sub">{history.length} orders recorded</div>
          </div>

          <div className="summary-kpi-item">
            <div className="summary-kpi-label">
              <i className="fa-solid fa-chart-line"></i> Daily Est. Profit
            </div>
            <div className="summary-kpi-value" style={{ color: 'var(--wa-green)' }}>
              ₹{grossProfit.toFixed(2)}
            </div>
            <div className="summary-kpi-sub">Direct Labor: -₹{totalLabor.toFixed(2)}</div>
          </div>

          <div className="summary-kpi-item">
            <div className="summary-kpi-label">
              <i className="fa-solid fa-boxes-stacked"></i> Stock Health
            </div>
            <div className="summary-kpi-value">
              {stock.length - lowStockItems.length} / {stock.length}
            </div>
            <div
              className="summary-kpi-sub"
              style={{ color: lowStockItems.length > 0 ? '#fca5a5' : '#86efac' }}
            >
              {lowStockItems.length > 0 ? `${lowStockItems.length} low stock alerts` : 'All healthy'}
            </div>
          </div>

          <div className="summary-kpi-item">
            <div className="summary-kpi-label">
              <i className="fa-solid fa-users"></i> Staff on Duty
            </div>
            <div className="summary-kpi-value">
              {presentStaff} / {employees.length}
            </div>
            <div className="summary-kpi-sub">{totalOTHours} hrs overtime logged</div>
          </div>

          <div className="summary-kpi-item">
            <div className="summary-kpi-label">
              <i className="fa-brands fa-whatsapp"></i> WhatsApp Dispatches
            </div>
            <div className="summary-kpi-value" style={{ color: 'var(--wa-green)' }}>
              {dispatchesCount}
            </div>
            <div className="summary-kpi-sub">Sent to {whatsappPhone}</div>
          </div>
        </div>
      </div>

      <div className="module-highlights-grid">
        <div className="highlight-box">
          <div className="highlight-title">
            <i className="fa-solid fa-cash-register" style={{ color: 'var(--primary-blue)' }}></i>
            Billing &amp; Sales History
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Completed Bills:</span>
            <span className="highlight-val">{history.length} orders</span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Average Order Ticket:</span>
            <span className="highlight-val">
              ₹{history.length ? (totalRevenue / history.length).toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Active Tables Served:</span>
            <span className="highlight-val">{new Set(history.map((b) => b.table)).size} tables</span>
          </div>
        </div>

        <div className="highlight-box">
          <div className="highlight-title">
            <i className="fa-solid fa-boxes-packing" style={{ color: '#059669' }}></i>
            Inventory &amp; Menu History
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Tracked Ingredients:</span>
            <span className="highlight-val">{stock.length} items</span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Threshold Violations:</span>
            <span
              className="highlight-val"
              style={{ color: lowStockItems.length > 0 ? 'var(--danger)' : 'var(--success)' }}
            >
              {lowStockItems.length} Critical
            </span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Menu Dishes Offered:</span>
            <span className="highlight-val">{menuItems.length} recipes</span>
          </div>
        </div>

        <div className="highlight-box">
          <div className="highlight-title">
            <i className="fa-solid fa-users" style={{ color: '#7c3aed' }}></i>
            Employee ERP &amp; Payroll History
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Active Team:</span>
            <span className="highlight-val">{employees.length} employees</span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Attendance Rate:</span>
            <span className="highlight-val">
              {employees.length ? ((presentStaff / employees.length) * 100).toFixed(0) : 0}% present
            </span>
          </div>
          <div className="highlight-item">
            <span className="highlight-label">Base Monthly Payroll:</span>
            <span className="highlight-val">₹{totalMonthlyPayroll.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="summary-toolbar">
        <div className="filter-pills">
          <button
            className={`filter-pill ${filter === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilter('ALL')}
          >
            All History ({summaryLog.length})
          </button>
          <button
            className={`filter-pill ${filter === 'BILLING' ? 'active' : ''}`}
            onClick={() => setFilter('BILLING')}
          >
            <i className="fa-solid fa-receipt"></i> Billing
          </button>
          <button
            className={`filter-pill ${filter === 'INVENTORY' ? 'active' : ''}`}
            onClick={() => setFilter('INVENTORY')}
          >
            <i className="fa-solid fa-box"></i> Inventory
          </button>
          <button
            className={`filter-pill ${filter === 'MENU' ? 'active' : ''}`}
            onClick={() => setFilter('MENU')}
          >
            <i className="fa-solid fa-utensils"></i> Menu
          </button>
          <button
            className={`filter-pill ${filter === 'ERP' ? 'active' : ''}`}
            onClick={() => setFilter('ERP')}
          >
            <i className="fa-solid fa-users"></i> Employee ERP
          </button>
          <button
            className={`filter-pill ${filter === 'ALERT' ? 'active' : ''}`}
            onClick={() => setFilter('ALERT')}
          >
            <i className="fa-solid fa-triangle-exclamation"></i> Stock Alerts
          </button>
          <button
            className={`filter-pill ${filter === 'ANALYSIS' ? 'active' : ''}`}
            onClick={() => setFilter('ANALYSIS')}
          >
            <i className="fa-solid fa-chart-line"></i> Daily Analysis
          </button>
        </div>

        <div className="search-input-wrap">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search history, dishes, staff, tables..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="timeline-feed">
        {filteredLogs.length === 0 ? (
          <div
            className="card"
            style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-light)' }}
          >
            <p>No activity found matching your criteria.</p>
          </div>
        ) : (
          filteredLogs.slice(0, isEmbedded ? 5 : undefined).map((log) => {
            const iconParts = getIconClass(log.module).split(' ');
            const waText = log.rawText || `${log.title}: ${log.description}`;
            const waUrl = getWhatsAppUrl(whatsappPhone, waText);

            return (
              <div className="timeline-item" key={log.id}>
                <div className={`timeline-icon-wrap ${iconParts[0]}`}>
                  <i className={iconParts.slice(1).join(' ')}></i>
                </div>

                <div className="timeline-content">
                  <div className="timeline-header">
                    <div className="timeline-title-row">
                      <span className={`timeline-badge ${getBadgeClass(log.module)}`}>
                        {log.module}
                      </span>
                      <span className="timeline-title">{log.title}</span>
                    </div>
                    <span className="timeline-time">{log.timestamp}</span>
                  </div>

                  <p className="timeline-desc">{log.description}</p>

                  <div className="timeline-tags">
                    {log.tags &&
                      log.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className={`timeline-tag ${
                            tag.includes('₹')
                              ? 'tag-accent'
                              : tag.includes('Alert') || tag.includes('Critical')
                                ? 'tag-danger'
                                : ''
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    <span className="wa-status-tag">
                      <i className="fa-brands fa-whatsapp"></i> WhatsApp Text Sent
                    </span>
                  </div>
                </div>

                <div className="timeline-actions">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-open-wa"
                    title="Open WhatsApp chat with pre-filled message"
                  >
                    <i className="fa-brands fa-whatsapp"></i> Open
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
