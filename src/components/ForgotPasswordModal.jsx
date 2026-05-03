import React from 'react';

export default function ForgotPasswordModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-hd">
          <div>
            <div className="modal-title">Security Compliance</div>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)', marginTop: '4px', letterSpacing: '0.06em' }}>
              Password Reset Authorization
            </div>
          </div>
          <button
            className="modal-close"
            onClick={onClose}
            title="Close"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <div style={{
            background: 'rgba(93, 18, 18, 0.1)',
            border: '1px solid rgba(93, 18, 18, 0.3)',
            borderLeft: '3px solid var(--maroon)',
            padding: '14px',
            borderRadius: '3px',
            marginBottom: '18px',
          }}>
            <p style={{
              fontSize: '13px',
              lineHeight: '1.6',
              color: 'var(--text-pri)',
              margin: 0,
            }}>
              For security compliance, password resets must be authorized by an administrator. Please contact the Ethnos Security Lead or your System Admin.
            </p>
          </div>

          <div style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            padding: '12px',
            borderRadius: '3px',
            fontSize: '11px',
            color: 'var(--text-dim)',
            fontFamily: 'var(--mono)',
            letterSpacing: '0.05em',
            lineHeight: '1.6',
          }}>
            <strong style={{ color: 'var(--text-sec)', display: 'block', marginBottom: '6px' }}>
              Security Policy
            </strong>
            Administrative password resets help maintain audit trail integrity and ensure authorized access control.
          </div>

          <button
            className="btn btn-primary"
            onClick={onClose}
            style={{ width: '100%', marginTop: '18px', justifyContent: 'center' }}
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}

// In ForgotPasswordModal.jsx
const handleForgotPassword = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  
  if (error) {
    alert('Error sending reset link');
  } else {
    alert('Check your email for a password reset link');
  }
};
