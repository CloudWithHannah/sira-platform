import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function DeleteClientModal({ isOpen, onClose, client }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirm('');
    setError('');
    onClose();
  };

  const handleDelete = async () => {
    if (confirm !== client.client_name) {
      setError('Name does not match. Please type the client name exactly.');
      return;
    }
    setDeleting(true);
    try {
      // Delete findings first (cascade should handle it but being explicit)
      await supabase.from('findings').delete().eq('client_id', client.id);
      await supabase.from('audits').delete().eq('client_id', client.id);
      const { error: dbErr } = await supabase.from('clients').delete().eq('id', client.id);
      if (dbErr) throw dbErr;
      navigate('/dashboard');
    } catch (e) {
      setError(e.message || 'Failed to delete. Try again.');
      setDeleting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '460px' }}>
        <div className="modal-hd">
          <div className="modal-title">Delete engagement</div>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">
          {/* Warning */}
          <div style={{
            background: 'var(--red-bg)', border: '1px solid var(--red-border)',
            borderRadius: 'var(--r-md)', padding: '12px 14px', marginBottom: '20px',
          }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--red)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
              Permanent action
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-1)', lineHeight: '1.6' }}>
              This will permanently delete <strong>{client.client_name}</strong> and all associated scans, findings, and reports. This cannot be undone.
            </div>
          </div>

          {/* Confirm by typing name */}
          <div className="form-group">
            <label className="label">
              Type <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-1)' }}>{client.client_name}</span> to confirm
            </label>
            <input
              type="text"
              className="input"
              value={confirm}
              onChange={e => { setConfirm(e.target.value); setError(''); }}
              placeholder={client.client_name}
              autoFocus
            />
          </div>

          {error && (
            <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px' }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={deleting || confirm !== client.client_name}
          >
            {deleting ? 'Deleting…' : 'Delete engagement'}
          </button>
        </div>
      </div>
    </div>
  );
}