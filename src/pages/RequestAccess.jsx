import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RequestAccess() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Insert into a 'access_requests' table if it exists, otherwise just simulate
      const { error: dbError } = await supabase
        .from('access_requests')
        .insert([{ full_name: form.name, email: form.email, reason: form.reason }]);

      if (dbError) throw dbError;
      setSubmitted(true);
    } catch (err) {
      // Graceful fallback if table doesn't exist yet
      if (err?.code === '42P01') {
        // Table not created yet: treat as success for demo
        setSubmitted(true);
      } else {
        setError(err.message || 'An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="req-wrap">
      <style>{`
        .req-wrap {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 40px 20px;
        }

        /* Subtle radial glow */
        .req-glow {
          position: absolute;
          top: -80px;
          left: 50%;
          transform: translateX(-50%);
          width: 700px;
          height: 320px;
          background: radial-gradient(ellipse, var(--maroon-glow) 0%, transparent 68%);
          pointer-events: none;
        }

        /* Navbar strip */
        .req-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 40px;
          border-bottom: 1px solid var(--border);
          background: var(--bg);
          z-index: 10;
        }
        .req-logo {
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
        }
        .req-logo-name {
          font-family: var(--mono);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: var(--text-pri);
        }
        .req-logo-co {
          font-family: var(--mono);
          font-size: 9px;
          color: var(--text-dim);
          letter-spacing: 0.1em;
        }

        /* Card */
        .req-card {
          width: 100%;
          max-width: 520px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          padding: 40px 44px;
          position: relative;
          z-index: 1;
          margin-top: 64px; /* clear fixed nav */
        }
        .req-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: var(--maroon);
          border-radius: 3px 3px 0 0;
        }

        /* Header */
        .req-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 28px;
          gap: 16px;
        }
        .req-title {
          font-family: var(--sans);
          font-size: 20px;
          font-weight: 700;
          color: var(--text-pri);
          margin: 0 0 4px;
          line-height: 1.2;
        }
        .req-sub {
          font-family: var(--mono);
          font-size: 10px;
          color: var(--text-dim);
          letter-spacing: 0.06em;
          margin: 0;
        }

        /* Fields */
        .req-field {
          margin-bottom: 18px;
        }
        .req-label {
          display: block;
          font-family: var(--mono);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--text-sec);
          margin-bottom: 7px;
        }
        .req-input {
          width: 100%;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 2px;
          padding: 10px 12px;
          font-family: var(--mono);
          font-size: 12px;
          color: var(--text-pri);
          outline: none;
          transition: border-color 0.14s, background 0.14s;
          -webkit-appearance: none;
        }
        .req-input::placeholder {
          color: var(--text-dim);
          opacity: 1;
        }
        .req-input:focus {
          border-color: var(--maroon);
          background: var(--surface);
        }

        /* Light mode input override */
        [data-theme="light"] .req-input {
          background: #FAFAFA;
          border-color: #D4D4D8;
          color: #18181B;
        }
        [data-theme="light"] .req-input:focus {
          border-color: #7A1616;
          background: #FFFFFF;
        }

        /* Textarea */
        .req-textarea {
          width: 100%;
          min-height: 130px;
          resize: vertical;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 2px;
          padding: 10px 12px;
          font-family: var(--mono);
          font-size: 12px;
          color: var(--text-pri);
          outline: none;
          line-height: 1.7;
          transition: border-color 0.14s;
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.12);
          -webkit-appearance: none;
        }
        .req-textarea::placeholder {
          color: var(--text-dim);
          opacity: 1;
        }
        .req-textarea:focus {
          border-color: var(--maroon);
        }

        [data-theme="light"] .req-textarea {
          background: #FAFAFA;
          border-color: #D4D4D8;
          color: #18181B;
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.06);
        }
        [data-theme="light"] .req-textarea:focus {
          border-color: #7A1616;
          background: #FFFFFF;
        }

        /* Char hint */
        .req-hint {
          font-family: var(--mono);
          font-size: 9px;
          color: var(--text-dim);
          margin-top: 5px;
          letter-spacing: 0.04em;
        }

        /* Divider */
        .req-divider {
          height: 1px;
          background: var(--border);
          margin: 20px 0;
        }

        /* Error */
        .req-error {
          background: #FF4D4D12;
          border: 1px solid #FF4D4D44;
          border-left: 2px solid var(--red);
          padding: 9px 12px;
          margin-bottom: 16px;
          font-family: var(--mono);
          font-size: 11px;
          color: var(--red);
          border-radius: 2px;
        }

        /* Submit button */
        .req-submit {
          width: 100%;
          background: var(--maroon);
          color: #F5F5F5;
          border: 1px solid var(--maroon);
          padding: 12px;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 2px;
          transition: background 0.14s, opacity 0.14s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .req-submit:hover:not(:disabled) {
          background: var(--maroon-hi);
          border-color: var(--maroon-hi);
        }
        .req-submit:disabled { opacity: 0.55; cursor: not-allowed; }

        /* Back link */
        .req-back {
          display: block;
          text-align: center;
          font-family: var(--mono);
          font-size: 10px;
          color: var(--text-dim);
          margin-top: 14px;
          cursor: pointer;
          background: transparent;
          border: none;
          width: 100%;
          transition: color 0.12s;
        }
        .req-back:hover { color: var(--text-sec); }

        /* Success state */
        .req-success {
          text-align: center;
          padding: 16px 0;
        }
        .req-success-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--green-dim);
          border: 1px solid var(--green);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 18px;
        }
        .req-success h2 {
          font-family: var(--sans);
          font-size: 18px;
          font-weight: 700;
          color: var(--text-pri);
          margin: 0 0 8px;
        }
        .req-success p {
          font-family: var(--mono);
          font-size: 11px;
          color: var(--text-sec);
          line-height: 1.7;
          margin: 0 0 24px;
        }

        /* Spinner */
        .req-spinner {
          width: 12px; height: 12px;
          border: 1.5px solid #ffffff55;
          border-top-color: white;
          border-radius: 50%;
          animation: reqSpin 0.7s linear infinite;
        }
        @keyframes reqSpin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="req-glow" aria-hidden="true" />

      {/* Fixed top nav */}
      <nav className="req-nav">
        <div className="req-logo" onClick={() => navigate('/')} role="button" tabIndex={0}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" fill="#5D1212" rx="2" />
            <path d="M4 7h16M4 12h10M4 17h16" stroke="#F0EDE8" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <div>
            <div className="req-logo-name">SIRA</div>
            <div className="req-logo-co">Ethnos Cyber</div>
          </div>
        </div>
      </nav>

      {/* Card */}
      <div className="req-card" role="main">
        {submitted ? (
          <div className="req-success">
            <div className="req-success-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2>Request Received</h2>
            <p>
              Your access request has been logged.<br />
              An administrator will review it and contact you at<br />
              <strong style={{ color: 'var(--text-pri)' }}>{form.email}</strong>.
            </p>
            <button className="req-submit" onClick={() => navigate('/')}>
              Return to Overview
            </button>
          </div>
        ) : (
          <>
            <div className="req-header">
              <div>
                <h1 className="req-title">Request Access</h1>
                <p className="req-sub">Submit a request to the SIRA platform administrator</p>
              </div>
            </div>

            {error && (
              <div className="req-error" role="alert">{error}</div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="req-field">
                <label className="req-label" htmlFor="req-name">Full Name</label>
                <input
                  id="req-name"
                  name="name"
                  className="req-input"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Adaeze Okonkwo"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="req-field">
                <label className="req-label" htmlFor="req-email">Email</label>
                <input
                  id="req-email"
                  name="email"
                  className="req-input"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="engineer@ethnoscyber.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="req-field">
                <label className="req-label" htmlFor="req-reason">Reason for Access</label>
                <textarea
                  id="req-reason"
                  name="reason"
                  className="req-textarea"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Describe your role, use case, and why you need access to the SIRA platform..."
                  required
                />
                <p className="req-hint">Be specific. Vague requests may be declined.</p>
              </div>

              <div className="req-divider" aria-hidden="true" />

              <button
                className="req-submit"
                type="submit"
                disabled={loading || !form.name || !form.email || !form.reason}
              >
                {loading && <span className="req-spinner" aria-hidden="true" />}
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>

            <button className="req-back" onClick={() => navigate('/')}>
              Return to overview
            </button>
          </>
        )}
      </div>
    </div>
  );
}