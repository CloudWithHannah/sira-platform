import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ClientSidebar({ client, activePage, onNavigate }) {
  const navigate = useNavigate();

  const engagementNav = [
    {
      id: 'overview',
      label: 'Overview',
      sub: 'Risk summary',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>
        </svg>
      )
    },
    {
      id: 'scans',
      label: 'Scan runs',
      sub: 'All discovery results',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2m5-9h4m-2-2v4"/>
        </svg>
      ),
      badge: 3
    },
    {
      id: 'findings',
      label: 'Findings',
      sub: 'Review & validate',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        </svg>
      ),
      badge: client.critical_findings || 0,
      badgeColor: 'amber'
    },
    {
      id: 'roadmap',
      label: 'Roadmap',
      sub: '90-day plan',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
        </svg>
      )
    },
    {
      id: 'reports',
      label: 'Reports',
      sub: 'Client deliverables',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/>
        </svg>
      )
    }
  ];

  const workspaceNav = [
    {
      id: 'dr',
      label: 'DR Testing',
      sub: 'Failover simulations',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15"/>
        </svg>
      )
    },
    {
      id: 'team',
      label: 'Team',
      sub: 'Assignment & access',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
        </svg>
      )
    },
    {
      id: 'logs',
      label: 'Activity log',
      sub: 'Audit trail',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
        </svg>
      )
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="brand-mark">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="logo-text">
          <span className="logo-name">SIRA</span>
          <span className="logo-co">Ethnos Cyber</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group">This engagement</div>
        {engagementNav.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon}
            <div className="nav-item-text">
              <span className="nav-item-label">{item.label}</span>
              <span className="nav-item-sub">{item.sub}</span>
            </div>
            {item.badge > 0 && (
              <span className={`nav-badge ${item.badgeColor || ''}`}>
                {item.badge}
              </span>
            )}
          </div>
        ))}

        <div className="nav-group" style={{ marginTop: '8px' }}>Workspace</div>
        {workspaceNav.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon}
            <div className="nav-item-text">
              <span className="nav-item-label">{item.label}</span>
              {item.sub && <span className="nav-item-sub">{item.sub}</span>}
            </div>
          </div>
        ))}
      </nav>

      <div className="user-row">
        <div className="avatar">NH</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="user-name">N. Opara</div>
          <div className="user-role">Cloud Engineer</div>
        </div>
        <div className="user-online"></div>
      </div>

      <div style={{ padding: '0 12px 12px' }}>
        <button 
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', justifyContent: 'center', fontSize: '11px' }}
          onClick={() => navigate('/dashboard')}
        >
          ← Back to all clients
        </button>
      </div>
    </aside>
  );
}