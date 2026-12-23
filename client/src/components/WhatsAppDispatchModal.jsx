import React from 'react';
import { getWhatsAppUrl } from '../utils/helpers.js';

export default function WhatsAppDispatchModal({
  isOpen,
  onClose,
  dispatches,
  whatsappPhone,
  autoOpen,
  setAutoOpen,
  onSendTest
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <i
              className="fa-brands fa-whatsapp"
              style={{ color: 'var(--wa-green)', fontSize: '24px' }}
            ></i>
            WhatsApp Notification Center
          </div>
          <button className="modal-close" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              background: 'var(--wa-light)',
              padding: '14px 18px',
              borderRadius: '10px',
              marginBottom: '20px',
              border: '1px solid rgba(37, 211, 102, 0.4)'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px'
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--wa-dark-green)' }}>
                Active WhatsApp Recipient:
              </span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--gray-800)' }}>
                {whatsappPhone}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
              All updates from Billing, Inventory, Daily Analysis, and Employee ERP are dispatched
              as text to this number.
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
              gap: '10px',
              flexWrap: 'wrap'
            }}
          >
            <label
              style={{
                fontSize: '13px',
                color: 'var(--gray-800)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={autoOpen}
                onChange={(e) => setAutoOpen(e.target.checked)}
              />
              Auto-launch WhatsApp Web in new tab on each update
            </label>

            <button className="btn-open-wa" onClick={onSendTest}>
              <i className="fa-solid fa-paper-plane"></i> Send Test WhatsApp Text
            </button>
          </div>

          <h4
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--gray-800)',
              marginBottom: '12px'
            }}
          >
            Dispatched WhatsApp Messages Log ({dispatches.length})
          </h4>

          {dispatches.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-light)' }}>
              <i
                className="fa-brands fa-whatsapp"
                style={{ fontSize: '32px', marginBottom: '8px', opacity: 0.5 }}
              ></i>
              <p>No messages dispatched yet in this session.</p>
            </div>
          ) : (
            <div className="dispatch-history-list">
              {dispatches.map((item, idx) => (
                <div className="dispatch-item" key={item.id || idx}>
                  <div className="dispatch-item-meta">
                    <span style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{item.title}</span>
                    <span style={{ color: 'var(--text-light)', fontSize: '11px' }}>
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="dispatch-text-box">{item.text}</div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <a
                      href={getWhatsAppUrl(whatsappPhone, item.text)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-open-wa"
                    >
                      <i className="fa-brands fa-whatsapp"></i> Open in WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
