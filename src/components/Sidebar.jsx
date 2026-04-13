import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

/* ── SVG WIRE-FRAME ICONS ─────────────────────────────────────── */
const Ico = ({ d, size = 15, stroke = 'currentColor', fill = 'none' }) => (
  <svg
    width={size} height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={stroke}
    strokeWidth={1.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const NAV_TOP = [
  {
    path: '/',
    label: 'Home',
    sub: 'Landing',
    icon: 'M3 10h4v7H3zM10 10h4v7h-4zM17 10h4v7h-4z',
  },
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  },
  {
    path: '/discovery',
    label: 'Discovery',
    sub: 'Automated Scans',
    icon: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2m5-9h4m-2-2v4',
  },
  {
    path: '/risk-review',
    label: 'Risk Review',
    sub: 'Manual Validation',
    icon: 'M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
  },
  {
    path: '/dr-testing',
    label: 'DR Testing',
    icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15',
  },
  {
    path: '/reports',
    label: 'Reports',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z',
  },
];

const NAV_BOTTOM = [
  {
    path: '/admin',
    label: 'Admin',
    sub: 'User/Group Permissions',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm6 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm4 10v-2a3 3 0 0 0-3-3',
  },
  {
    path: '/audit-logs',
    label: 'Audit Logs',
    icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2',
  },
  {
    path: '/settings',
    label: 'Tool Settings',
    icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37 1 .608 2.296.07 2.572-1.065z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  },
];

function NavItem({ item }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        `nav-item${isActive ? ' active' : ''}`
      }
      title={item.sub || item.label}
    >
      <Ico d={item.icon} size={14} />
      <span className="nav-text">
        {item.label}
        {item.sub && <span className="nav-sub">{item.sub}</span>}
      </span>
    </NavLink>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        {/* Ethnos mark */}
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
          <rect width="26" height="26" fill="#5D1212" />
          <path
            d="M5 8h16M5 13h10M5 18h16"
            stroke="#F0EDE8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <div className="logo-text-wrap">
          <span className="logo-name">SIRA</span>
          <span className="logo-company">Ethnos Cyber</span>
        </div>
      </div>

      {/* Top navigation */}
      <nav className="sidebar-nav" aria-label="Primary">
        <div className="nav-section-label">Platform</div>
        {NAV_TOP.map(item => (
          <NavItem key={item.path} item={item} />
        ))}
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Bottom navigation */}
      <nav className="sidebar-nav sidebar-bottom" aria-label="Admin">
        <div className="nav-section-label">Admin</div>
        {NAV_BOTTOM.map(item => (
          <NavItem key={item.path} item={item} />
        ))}
      </nav>

      {/* User row */}
      <div className="user-row">
        <div className="avatar" aria-hidden="true">NH</div>
        <div className="user-info">
          <div className="user-name">N. Opara</div>
          <div className="user-role">Cloud Engineer</div>
        </div>
        {/* Online dot */}
        <span className="dot dot-green" title="Online" />
      </div>
      <button className="btn btn-danger" style={{ margin: '12px 16px 18px' }} onClick={handleLogout}>
        Sign out
      </button>

      <style>{`
        .sidebar {
          width: var(--sidebar-w, 224px);
          background: var(--surface);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          height: 100vh;
          overflow: hidden;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px 16px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .logo-name {
          display: block;
          font-family: var(--mono);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: var(--text-pri);
          line-height: 1;
        }
        .logo-company {
          display: block;
          font-family: var(--mono);
          font-size: 9px;
          letter-spacing: 0.1em;
          color: var(--text-dim);
          margin-top: 2px;
        }

        .sidebar-nav { padding: 6px 0; }
        .sidebar-bottom { border-top: 1px solid var(--border); }

        .nav-section-label {
          font-family: var(--mono);
          font-size: 8.5px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--text-dim);
          padding: 10px 16px 4px;
        }

        .nav-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 8px 16px;
          color: var(--text-sec);
          text-decoration: none;
          border-left: 2px solid transparent;
          transition: background 0.12s, color 0.12s, border-color 0.12s;
          cursor: pointer;
          user-select: none;
        }
        .nav-item svg { flex-shrink: 0; margin-top: 1px; }
        .nav-item:hover { color: var(--text-pri); background: var(--surface-2); }
        .nav-item.active {
          color: var(--text-pri);
          background: #5D121218;
          border-left-color: var(--maroon);
        }

        .nav-text {
          display: flex;
          flex-direction: column;
          font-family: var(--sans);
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1.3;
        }
        .nav-sub {
          font-family: var(--mono);
          font-size: 9px;
          color: var(--text-dim);
          font-weight: 400;
          margin-top: 1px;
        }
        .nav-item.active .nav-sub { color: var(--text-sec); }

        .user-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .avatar {
          width: 30px; height: 30px;
          background: var(--maroon);
          color: var(--text-pri);
          font-family: var(--mono);
          font-size: 10px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 2px;
          flex-shrink: 0;
        }
        .user-info { flex: 1; min-width: 0; }
        .user-name {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-pri);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .user-role {
          font-family: var(--mono);
          font-size: 9px;
          color: var(--text-dim);
          margin-top: 1px;
        }

        @media (max-width: 900px) {
          .sidebar {
            width: 100% !important;
            height: auto !important;
            min-height: auto;
            border-right: none;
            border-bottom: 1px solid var(--border);
          }

          .sidebar-logo {
            padding: 16px 14px;
            justify-content: space-between;
          }

          .nav-section-label {
            padding: 10px 14px 4px;
          }

          .nav-item {
            padding: 10px 14px;
            align-items: center;
          }

          .nav-text {
            font-size: 12px;
          }

          .nav-sub {
            display: none;
          }

          .user-row {
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 10px;
            padding: 14px 14px;
          }

          .avatar {
            width: 34px;
            height: 34px;
          }
        }

        @media (max-width: 600px) {
          .sidebar {
            border-radius: 0;
          }

          .nav-item {
            gap: 8px;
          }

          .logo-name {
            font-size: 13px;
          }

          .logo-company {
            font-size: 8px;
          }
        }
      `}</style>
    </aside>
  );
}
