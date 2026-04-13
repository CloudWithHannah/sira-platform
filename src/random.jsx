import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ThemeToggle from '../components/ThemeToggle';

export default function Login({ onLogin }) {
  const navigate    = useNavigate();
  const [email, setEmail]     = useState('');
  const [pass,  setPass]      = useState('');
  const [iamMode, setIamMode] = useState('credentials');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode]     = useState(false);
  const [resetSent, setResetSent]       = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    onLogin();
    navigate('/dashboard');
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResetSent(false);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }

    setResetSent(true);
  };

  const signInWithAWS = async () => {
    // AWS SSO via SAML — configure provider in Supabase Auth dashboard first
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'saml',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (authError) setError(authError.message);
  };

  const signInWithAzure = async () => {
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'azure',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (authError) setError(authError.message);
  };

  return (
    <div className="auth-wrap" aria-label="Sign In">
      <style>{`
        .auth-wrap {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .auth-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }
        .auth-card-title {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .auth-card-title h1 {
          margin: 0;
          font-size: 22px;
          color: var(--text-pri);
        }
        .auth-card-title p {
          margin: 0;
          font-size: 11px;
          color: var(--text-dim);
          letter-spacing: 0.08em;
        }
        .password-wrapper {
          position: relative;
        }
        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: var(--maroon);
          cursor: pointer;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          padding: 4px;
        }
        [data-theme="light"] .password-toggle {
          color: #5D1212;
          font-weight: 600;
        }
        .sso-panel {
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 16px;
          background: var(--surface);
          margin-top: 16px;
        }
        .sso-panel .section-label {
          font-family: var(--mono);
          font-size: 9px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--text-sec);
          margin-bottom: 14px;
        }
        .sso-grid {
          display: grid;
          gap: 10px;
          margin-top: 4px;
        }
        .sso-btn {
          width: 100%;
          background: var(--bg);
          border: 1px solid var(--border);
          color: var(--text-pri);
          padding: 14px 12px;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 4px;
          transition: border-color 0.12s, color 0.12s, background 0.12s;
        }
        .sso-btn:hover { border-color: var(--maroon); color: var(--text-pri); background: var(--surface-2); }
        .divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 18px 0;
          color: var(--text-dim);
          font-family: var(--mono);
          font-size: 11px;
        }
        .divider::before,
        .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border);
        }
        .link-button {
          background: transparent;
          color: var(--maroon);
          border: none;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
        }
        [data-theme="light"] .link-button {
          color: #5D1212;
          font-weight: 600;
        }
        .link-button:hover { text-decoration: underline; }
        /* Light mode input styles */
        [data-theme="light"] .input {
          background: #FAFAFA;
          border-color: #D4D4D8;
          color: #18181B;
        }
        [data-theme="light"] .input:focus {
          border-color: #7A1616;
          background: #FFFFFF;
        }
        .auth-bg-glow {
          position: absolute;
          top: -120px; left: 50%;
          transform: translateX(-50%);
          width: 600px; height: 300px;
          background: radial-gradient(ellipse, #5D121230 0%, transparent 70%);
          pointer-events: none;
        }
        .auth-card {
          width: 400px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          padding: 36px;
          position: relative;
          z-index: 1;
        }
        .auth-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: var(--maroon);
        }
        .auth-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 28px;
        }
        .auth-title {
          font-family: var(--sans);
          font-size: 18px;
          font-weight: 700;
          color: var(--text-pri);
          margin-bottom: 4px;
        }
        .auth-sub {
          font-family: var(--mono);
          font-size: 10px;
          color: var(--text-dim);
          letter-spacing: 0.06em;
          margin-bottom: 24px;
        }
        .iam-strip {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 2px;
          padding: 10px 12px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .iam-lbl {
          font-family: var(--mono);
          font-size: 9px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-sec);
          white-space: nowrap;
        }
        .iam-tabs { display: flex; gap: 3px; }
        .iam-tab {
          font-family: var(--mono);
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.06em;
          padding: 4px 9px;
          border: 1px solid var(--border);
          background: transparent;
          color: var(--text-dim);
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.12s;
        }
        .iam-tab:hover { color: var(--text-sec); border-color: var(--text-dim); }
        .iam-tab.active {
          background: var(--maroon);
          border-color: var(--maroon);
          color: var(--text-pri);
        }
        .field { margin-bottom: 14px; }
        .error-bar {
          background: #FF4D4D18;
          border: 1px solid #FF4D4D44;
          border-left: 2px solid var(--red);
          padding: 9px 12px;
          margin-bottom: 14px;
          font-family: var(--mono);
          font-size: 11px;
          color: var(--red);
          border-radius: 2px;
        }
        .sso-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 4px;
        }
        .sso-btn {
          background: var(--bg);
          border: 1px solid var(--border);
          color: var(--text-sec);
          padding: 12px 10px;
          font-family: var(--mono);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 2px;
          transition: border-color 0.12s, color 0.12s;
        }
        .sso-btn:hover { border-color: var(--maroon); color: var(--text-pri); }
        .submit-btn {
          width: 100%;
          background: var(--maroon);
          color: var(--text-pri);
          border: 1px solid var(--maroon);
          padding: 11px;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 2px;
          transition: background 0.14s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }
        .submit-btn:hover:not(:disabled) { background: var(--maroon-hi); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .back-link {
          display: block;
          text-align: center;
          font-family: var(--mono);
          font-size: 10px;
          color: var(--text-dim);
          margin-top: 14px;
          cursor: pointer;
          transition: color 0.12s;
        }
        .back-link:hover { color: var(--text-sec); }
        .spinner {
          width: 12px; height: 12px;
          border: 1.5px solid #ffffff44;
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="auth-bg-glow" aria-hidden="true" />

      <div className="auth-card">
        <div className="auth-card-header">
          <div className="auth-card-title">
            <h1>Platform Access</h1>
            <p>Authenticate to access the SIRA workbench</p>
          </div>
          <ThemeToggle />
        </div>
        <div className="auth-logo">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" fill="#5D1212" rx="2" />
            <path d="M5 9h18M5 14h11M5 19h18" stroke="#F0EDE8" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', color: 'var(--text-pri)' }}>
              SIRA
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
              Ethnos Cyber
            </div>
          </div>
        </div>

        <h1 className="auth-title">Platform Access</h1>
        <p className="auth-sub">Authenticate to access the SIRA workbench</p>

        {/* IAM Mode selector */}
        <div className="iam-strip">
          <span className="iam-lbl">Auth Mode</span>
          <div className="iam-tabs" role="group" aria-label="Authentication mode">
            {[
              { id: 'credentials', label: 'Credentials' },
              { id: 'aws',         label: 'AWS SSO' },
              { id: 'azure',       label: 'Azure AD' },
            ].map(tab => (
              <button
                key={tab.id}
                className={`iam-tab${iamMode === tab.id ? ' active' : ''}`}
                onClick={() => { setIamMode(tab.id); setError(null); }}
                aria-pressed={iamMode === tab.id}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="error-bar" role="alert">
            {error}
          </div>
        )}

        {/* Credentials form */}
        {iamMode === 'credentials' && !forgotMode && (
          <form onSubmit={submit} noValidate>
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="engineer@ethnoscyber.com"
                autoComplete="email"
                required
              />
            </div>
            <div className="field password-wrapper">
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                value={pass}
                onChange={e => setPass(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <button type="button" className="link-button" onClick={() => {
                setForgotMode(true);
                setError(null);
                setResetSent(false);
              }}>
                Forgot password?
              </button>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)' }}>Credentials</span>
            </div>
            <button className="submit-btn" type="submit" disabled={loading}>
              {loading && <span className="spinner" aria-hidden="true" />}
              {loading ? 'Authenticating...' : 'Access Platform'}
            </button>
          </form>
        )}
        {iamMode === 'credentials' && forgotMode && (
          <form onSubmit={resetPassword} noValidate>
            <div className="field">
              <label className="label" htmlFor="email-reset">Email</label>
              <input
                id="email-reset"
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="engineer@ethnoscyber.com"
                autoComplete="email"
                required
              />
            </div>
            <button className="submit-btn" type="submit" disabled={loading}>
              {loading && <span className="spinner" aria-hidden="true" />}
              {loading ? 'Sending reset...' : 'Send reset link'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ marginTop: 10, width: '100%' }}
              onClick={() => { setForgotMode(false); setError(null); }}
            >
              Back to sign in
            </button>
            {resetSent && (
              <div style={{ marginTop: 12, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--green)' }}>
                Password reset link sent. Check your inbox.
              </div>
            )}
          </form>
        )}

        {/* SSO options */}
        {(iamMode === 'aws' || iamMode === 'azure') && (
          <div className="sso-panel">
            <div className="section-label">Continue with</div>
            <div className="sso-grid">
              <button className="sso-btn" onClick={iamMode === 'aws' ? signInWithAWS : signInWithAzure}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  {iamMode === 'aws' ? (
                    <path d="M4 4h16v16H4z" fill="none" />
                  ) : (
                    <path d="M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0z" />
                  )}
                </svg>
                {iamMode === 'aws' ? 'Continue with AWS SSO' : 'Continue with Azure AD'}
              </button>
              <button className="sso-btn" onClick={iamMode === 'aws' ? signInWithAWS : signInWithAzure}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
                  <path d="M8 12h8" />
                </svg>
                Use corporate SSO provider
              </button>
            </div>
            <div style={{ marginTop: 12, fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)', textAlign: 'center' }}>
              Redirects to your organisation identity provider
            </div>
          </div>
        )}

        <a className="back-link" onClick={() => navigate('/')} role="button" tabIndex={0}>
          Return to overview
        </a>
      </div>
    </div>
  );
}