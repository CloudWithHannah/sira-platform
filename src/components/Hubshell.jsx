import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Themepeeltoggle from './Themepeeltoggle';

const NAV = [
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Engagements',
    sub: 'All clients',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>
      </svg>
    ),
  },
  {
    id: 'audit-logs',
    path: '/audit-logs',
    label: 'Audit Logs',
    sub: 'Activity trail',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
      </svg>
    ),
  },
  {
    id: 'admin',
    path: '/admin',
    label: 'Admin',
    sub: 'Team & access',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
      </svg>
    ),
  },
];

export default function HubShell({ children, userName }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = React.useState(false);

  const isActive = (path) => location.pathname === path;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="hub-screen">

      {/* ── TOP BRAND BAR ── */}
      <div className="hub-topbar">
        <div
          className="hub-brand"
          onClick={() => navigate('/')}
          style={{ cursor: 'pointer' }}
          title="Return to home"
        >
          <div className="brand-mark">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="brand-name">SIRA</div>
            <div className="brand-co">Ethnos Cyber</div>
          </div>
        </div>

        <div className="hub-topbar-right">
          <Themepeeltoggle />
          <div className="hub-user">
            <div className="hub-avatar">NH</div>
            <div>
              <div className="hub-user-name">N. Opara</div>
              <div className="hub-user-role">Cloud Engineer</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="hub-body">

        {/* ── ICON RAIL SIDEBAR — persists across all hub pages ── */}
        <div
          className="hub-sidebar"
          style={{
            width: expanded ? '180px' : '56px',
            transition: 'width 0.2s var(--ease)',
            alignItems: expanded ? 'stretch' : 'center',
          }}
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
        >
          {NAV.map(item => (
            <button
              key={item.id}
              className={`hub-icon-btn ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={!expanded ? item.label : undefined}
              style={{
                width: expanded ? '100%' : '36px',
                justifyContent: 'flex-start',
                padding: expanded ? '0 12px' : '0',
                gap: expanded ? '10px' : '0',
              }}
            >
              <span style={{ flexShrink: 0, display: 'flex' }}>{item.icon}</span>
              {expanded && (
                <div style={{ textAlign: 'left', minWidth: 0 }}>
                  <div style={{
                    fontFamily: 'var(--sans)', fontSize: '12px', fontWeight: 500,
                    color: isActive(item.path) ? 'var(--text-1)' : 'var(--text-2)',
                    lineHeight: 1.2, whiteSpace: 'nowrap',
                  }}>
                    {item.label}
                  </div>
                  <div style={{
                    fontFamily: 'var(--mono)', fontSize: '9px',
                    color: 'var(--text-3)', whiteSpace: 'nowrap', marginTop: '1px',
                  }}>
                    {item.sub}
                  </div>
                </div>
              )}
            </button>
          ))}

          <div className="hub-icon-spacer" />

          {/* Sign out */}
          <button
            className="hub-icon-btn"
            onClick={handleSignOut}
            title={!expanded ? 'Sign out' : undefined}
            style={{
              width: expanded ? '100%' : '36px',
              justifyContent: 'flex-start',
              padding: expanded ? '0 12px' : '0',
              gap: expanded ? '10px' : '0',
            }}
          >
            <span style={{ flexShrink: 0, display: 'flex' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </span>
            {expanded && (
              <div style={{
                fontFamily: 'var(--sans)', fontSize: '12px',
                fontWeight: 500, color: 'var(--text-2)', whiteSpace: 'nowrap',
              }}>
                Sign out
              </div>
            )}
          </button>
        </div>

        {/* ── PAGE CONTENT ── */}
        <div className="hub-main">
          {children}
        </div>
      </div>
    </div>
  );
}