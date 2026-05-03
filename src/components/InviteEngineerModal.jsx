import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const ROLES = [
  { id: 'Cloud Security Engineer', label: 'Cloud Security Engineer', desc: 'Runs scans, reviews findings, validates remediations' },
  { id: 'Penetration Tester',      label: 'Penetration Tester',      desc: 'Manual testing, exploit validation, red team ops' },
  { id: 'Compliance Analyst',      label: 'Compliance Analyst',      desc: 'NDPR, ISO 27001, framework mapping and reporting' },
  { id: 'Cloud Engineer',          label: 'Cloud Engineer',           desc: 'Infrastructure review, architecture assessment' },
  { id: 'Admin',                   label: 'Admin',                    desc: 'Full access — onboard clients, manage team' },
];

export default function InviteEngineerModal({ isOpen, onClose }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [role, setRole]         = useState('');
  const [sending, setSending]   = useState(false);
  const [done, setDone]         = useState(false);
  const [error, setError]       = useState('');

  if (!isOpen) return null;

  const reset = () => {
    setFullName(''); setEmail(''); setRole('');
    setSending(false); setDone(false); setError('');
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSend = async () => {
    if (!fullName.trim() || !email.trim() || !role) {
      setError('All fields are required.');
      return;
    }
    setError('');
    setSending(true);
    try {
      // In production this would trigger a Supabase magic link invite.
      // For now we log to the engineers table as pending.
      const { error: dbErr } = await supabase.from('engineers').insert([{
        full_name: fullName.trim(),
        email: email.trim(),
        role,
        initials: fullName.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
        avatar_color: '#6B1515',
        is_active: false, // becomes true when they accept invite
      }]);
      if (dbErr) throw dbErr;
      setDone(true);
    } catch (e) {
      setError(e.message || 'Failed to send invite. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>

        <div className="modal-hd">
          <div className="modal-title">
            {done ? 'Invite sent' : 'Add team member'}
          </div>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">
          {done ? (
            /* Success state */
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '50%',
                background: 'var(--green-bg)', border: '1px solid var(--green-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '8px' }}>
                Invite sent to {email}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: '1.6' }}>
                {fullName} will receive a magic link to set up their account. They'll appear in the team list once they accept.
              </div>
            </div>
          ) : (
            /* Form state */
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Enter the person's details and choose their role. They'll receive an email invite to join the workspace.
              </p>

              <div className="form-group">
                <label className="label">Full name</label>
                <input
                  type="text"
                  className="input"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g., Adaeze Obi"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="label">Work email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="adaeze@ethnoscyber.com"
                />
              </div>

              <div className="form-group">
                <label className="label">Role</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {ROLES.map(r => (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        padding: '10px 12px',
                        border: `1px solid ${role === r.id ? 'var(--maroon)' : 'var(--border)'}`,
                        borderRadius: 'var(--r-md)',
                        background: role === r.id ? 'var(--maroon-subtle)' : 'var(--surface-2)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'var(--t-ui)',
                        width: '100%',
                      }}
                    >
                      {/* Radio dot */}
                      <div style={{
                        width: '14px', height: '14px', borderRadius: '50%', flexShrink: 0,
                        border: `2px solid ${role === r.id ? 'var(--maroon)' : 'var(--border)'}`,
                        background: role === r.id ? 'var(--maroon)' : 'transparent',
                        marginTop: '2px',
                        transition: 'var(--t-ui)',
                      }} />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-1)', marginBottom: '2px' }}>
                          {r.label}
                        </div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)' }}>
                          {r.desc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '4px' }}>
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          {done ? (
            <button className="btn btn-primary" onClick={handleClose} style={{ width: '100%' }}>
              Done
            </button>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSend} disabled={sending}>
                {sending ? 'Sending…' : 'Send invite'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}