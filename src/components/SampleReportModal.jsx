import React from 'react';

export default function SampleReportModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '700px' }}
      >
        <div className="modal-hd">
          <h2 className="modal-title">Sample Report</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body" style={{ padding: '40px', textAlign: 'center' }}>
          {/* Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 24px',
            borderRadius: '50%',
            background: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--maroon)'
          }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          
          <h3 style={{ 
            fontSize: '20px', 
            fontWeight: 600, 
            color: 'var(--text-1)', 
            marginBottom: '12px',
            fontFamily: 'var(--sans)'
          }}>
            Your sample report is on its way
          </h3>
          
          <p style={{ 
            fontSize: '14px', 
            color: 'var(--text-2)', 
            lineHeight: 1.6,
            maxWidth: '440px',
            margin: '0 auto 24px'
          }}>
            Enter your work email below and we'll send you a detailed sample report showing how SIRA identifies security gaps, maps compliance violations, and provides actionable remediation steps.
          </p>

          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            maxWidth: '400px', 
            margin: '0 auto' 
          }}>
            <input
              type="email"
              className="input"
              placeholder="you@company.com"
              style={{ flex: 1 }}
            />
            <button 
              className="btn btn-primary"
              onClick={() => {
                alert('Sample report sent! Check your email.');
                onClose();
              }}
            >
              Send Report
            </button>
          </div>

          <p style={{ 
            fontSize: '11px', 
            color: 'var(--text-3)', 
            marginTop: '16px',
            fontFamily: 'var(--mono)'
          }}>
            We'll never share your email. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </div>
  );
}