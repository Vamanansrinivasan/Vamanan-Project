import React, { useState } from 'react';

export default function WhatsAppAuthGate({ onLogin, savedPhone, isSubmitting, apiError }) {
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState(savedPhone ? savedPhone.replace(/^\+\d+\s*/, '') : '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      setError('Please enter a valid WhatsApp mobile number (minimum 7-10 digits).');
      return;
    }
    setError('');
    onLogin(countryCode, digits);
  };

  const handleDemoFill = () => {
    setCountryCode('+91');
    setPhone('9876543210');
    setError('');
  };

  const displayError = error || apiError;

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <div className="auth-badge">
          <i className="fa-brands fa-whatsapp"></i> Live Dispatch System
        </div>

        <h2 className="auth-title">Enter WhatsApp Number</h2>
        <p className="auth-desc">
          Please enter your WhatsApp mobile number below. Once entered, the main page opens up.
          Every update in the summary block (Billing, Stock, Analysis, Menu &amp; ERP) will be
          dispatched to this number as a text message.
        </p>

        {displayError && (
          <div
            style={{
              background: '#fee2e2',
              color: '#991b1b',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <i className="fa-solid fa-circle-exclamation"></i> {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <label className="auth-label">WhatsApp Mobile Number</label>
            <div className="phone-input-row">
              <select
                className="country-select"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                <option value="+91">🇮🇳 +91 (IN)</option>
                <option value="+1">🇺🇸 +1 (US)</option>
                <option value="+44">🇬🇧 +44 (UK)</option>
                <option value="+971">🇦🇪 +971 (UAE)</option>
                <option value="+61">🇦🇺 +61 (AU)</option>
                <option value="+65">🇸🇬 +65 (SG)</option>
              </select>
              <input
                type="tel"
                className="phone-input"
                placeholder="Enter WhatsApp number..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            <i className="fa-brands fa-whatsapp" style={{ fontSize: '18px' }}></i>
            {isSubmitting ? 'Connecting...' : 'Enter & Open Main Page'}
          </button>
        </form>

        <button type="button" className="demo-fill-btn" onClick={handleDemoFill}>
          <i className="fa-solid fa-wand-magic-sparkles"></i> Quick Demo: Use +91 98765 43210
        </button>

        <div className="auth-feature-box">
          <div className="auth-feature-title">
            <i className="fa-solid fa-bell" style={{ color: 'var(--wa-green)' }}></i> Real-time
            Summary Dispatch:
          </div>
          <ul className="auth-feature-list">
            <li>
              <i className="fa-solid fa-check"></i> <strong>Billing System:</strong> Bill totals,
              items, and stock deductions
            </li>
            <li>
              <i className="fa-solid fa-check"></i> <strong>Dashboard &amp; Stock:</strong>{' '}
              Real-time low-stock threshold warnings
            </li>
            <li>
              <i className="fa-solid fa-check"></i> <strong>Daily Analysis:</strong> Gross profit,
              revenue, and usage audits
            </li>
            <li>
              <i className="fa-solid fa-check"></i> <strong>Employee ERP:</strong> Staff attendance
              and overtime updates
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
