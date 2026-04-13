import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuditStatusNew() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M12 20v-6m0 0V4m0 6h6m-6 0H6" />
          </svg>
          Audit status
        </div>
      </div>

      <div style={{ padding: 24, maxWidth: 720 }}>
        <div className="panel">
          <div className="panel-hd">
            <span className="panel-title">Audit started</span>
          </div>
          <div style={{ padding: 16 }}>
            <p className="text-sm text-[#94A3B8]">Your audit has been launched and will appear in the audit status view once it begins.</p>
            <button
              className="btn btn-primary btn-sm"
              style={{ marginTop: 16 }}
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
