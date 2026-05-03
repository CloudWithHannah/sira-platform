import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Themepeeltoggle from '../components/Themepeeltoggle';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      if (data.session) {
        onLogin();
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      
      {/* LEFT PANEL - Brand */}
      <div className="login-panel-left">
        
        {/* Brand Logo */}
        <div className="login-brand">
          <div className="brand" onClick={() => navigate('/')}>
            <div className="brand-mark">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="brand-name">SIRA</div>
              <div className="brand-sub">Ethnos Cyber</div>
            </div>
          </div>
        </div>

        {/* Pitch */}
        <div className="login-panel-pitch">
          <h2 className="login-pitch-heading">
            Precision audit.<br/>
            <em>Zero guesswork.</em>
          </h2>
          <p className="login-pitch-body">
            SIRA gives your security team a complete picture of every misconfiguration in your cloud environment — scored, mapped to compliance frameworks, and ready to remediate.
          </p>
        </div>

        {/* Stats Footer */}
        <div className="login-panel-footer">
          <div className="login-footer-stat">
            <div className="login-footer-val">312</div>
            <div className="login-footer-lbl">Controls checked</div>
          </div>
          <div className="login-footer-div"></div>
          <div className="login-footer-stat">
            <div className="login-footer-val">24h</div>
            <div className="login-footer-lbl">Report delivery</div>
          </div>
          <div className="login-footer-div"></div>
          <div className="login-footer-stat">
            <div className="login-footer-val">70%</div>
            <div className="login-footer-lbl">Audit margin</div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
      <div className="login-panel-right">
        <div className="login-form-wrap">
          
          {/* Header */}
          <div className="login-form-header">
            <div>
              <h1 className="login-heading">Sign in to SIRA</h1>
              <p className="login-sub">Use your organisation credentials or SSO provider</p>
            </div>
            <Themepeeltoggle />
          </div>

          {/* Auth Tabs */}
          <div className="auth-tabs" role="tablist">
            {[
              { id: 'email', label: 'Email' },
              { id: 'aws', label: 'AWS SSO' },
              { id: 'azure', label: 'Azure AD' }
            ].map(tab => (
              <button
                key={tab.id}
                className={`auth-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Error Bar */}
          {error && (
            <div className="error-bar">
              {error}
            </div>
          )}

          {/* Email Login Form */}
          {activeTab === 'email' && (
            <form onSubmit={handleEmailLogin}>
              <div className="field">
                <label className="field-label">Email address</label>
                <input
                  type="email"
                  className="field-input"
                  placeholder="engineer@ethnoscyber.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <div className="field-row">
                  <label className="field-label">Password</label>
                  <button 
                    type="button"
                    className="link-btn"
                    onClick={() => alert('Password reset email sent!')}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="pw-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="field-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary login-submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}

          {/* AWS SSO */}
          {activeTab === 'aws' && (
            <div className="sso-section">
              <p className="sso-label">Continue with your AWS identity provider</p>
              <button
                className="sso-btn"
                onClick={() => alert('AWS SSO integration coming soon')}
              >
                <svg className="sso-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 1 0-.1-9.999 5.002 5.002 0 0 0-9.78 2.096A4.001 4.001 0 0 0 3 15z"/>
                </svg>
                Continue with AWS SSO
              </button>
              <p className="sso-hint">
                You'll be redirected to your organisation's AWS identity centre
              </p>
            </div>
          )}

          {/* Azure AD */}
          {activeTab === 'azure' && (
            <div className="sso-section">
              <p className="sso-label">Continue with your Microsoft identity provider</p>
              <button
                className="sso-btn"
                onClick={() => alert('Azure AD integration coming soon')}
              >
                <svg className="sso-icon" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="9" height="9" fill="#F25022"/>
                  <rect x="13" y="2" width="9" height="9" fill="#7FBA00"/>
                  <rect x="2" y="13" width="9" height="9" fill="#00A4EF"/>
                  <rect x="13" y="13" width="9" height="9" fill="#FFB900"/>
                </svg>
                Continue with Azure AD
              </button>
              <p className="sso-hint">
                You'll be redirected to your organisation's Microsoft Entra ID
              </p>
            </div>
          )}

          {/* Footer */}
          <p className="theme-note">
            Protected by Supabase Auth · TLS 1.3 end-to-end
          </p>
        </div>
      </div>
    </div>
  );
}