import React from 'react';
import { getWhatsAppUrl } from '../utils/helpers.js';

export default function WhatsAppLiveToast({ toast, onClose }) {
  if (!toast) return null;

  const waUrl = getWhatsAppUrl(toast.phone, toast.text);

  return (
    <div className="wa-toast-container">
      <div className="wa-toast-card">
        <div className="wa-toast-header">
          <div className="wa-toast-brand">
            <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px' }}></i> WhatsApp Text
            Dispatched
          </div>
          <div className="wa-toast-recipient">To: {toast.phone}</div>
        </div>

        <div className="wa-toast-body">{toast.text}</div>

        <div className="wa-toast-footer">
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="wa-toast-btn">
            <i className="fa-brands fa-whatsapp"></i> Open in WhatsApp Web
          </a>
          <button className="wa-toast-dismiss" onClick={onClose}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
