import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const SECTORS = [
  'Banking · Fintech', 'SaaS · Technology', 'Insurance · Data',
  'Government · Payments', 'Healthcare · Data', 'Telecoms',
  'Energy · Utilities', 'Other',
];

const BRAND_COLORS = [
  '#F87171', '#60A5FA', '#34D399', '#FBBF24',
  '#A78BFA', '#F472B6', '#FB923C', '#4ADE80',
];

export default function EditClientModal({ isOpen, onClose, client, onSaved }) {
  const [clientName, setClientName] = useState(client.client_name);
  const [contactEmail, setContactEmail] = useState(client.contact_email);
  const [sector, setSector] = useState(client.sector || SECTORS[0]);
  const [brandColor, setBrandColor] = useState(client.brand_color || BRAND_COLORS[0]);
  const [deadline, setDeadline] = useState(
    client.deadline ? new Date(client.deadline).toISOString().split('T')[0] : ''
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!clientName.trim() || !contactEmail.trim()) {
      setError('Name and email are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { error: dbErr } = await supabase
        .from('clients')
        .update({
          client_name: clientName.trim(),
          contact_email: contactEmail.trim(),
          sector,
          brand_color: brandColor,
          deadline: deadline ? new Date(deadline).toISOString() : null,
        })
        .eq('id', client.id);
      if (dbErr) throw dbErr;
      onSaved();
      onClose();
    } catch (e) {
      setError(e.message || 'Failed to save. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="modal-hd">
          <div className="modal-title">Edit engagement</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="label">Client Name</label>
            <input type="text" className="input" value={clientName}
              onChange={e => setClientName(e.target.value)} autoFocus />
          </div>

          <div className="form-group">
            <label className="label">Contact Email</label>
            <input type="email" className="input" value={contactEmail}
              onChange={e => setContactEmail(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="label">Sector</label>
            <select className="input" value={sector} onChange={e => setSector(e.target.value)}>
              {SECTORS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="label">Deadline</label>
            <input type="date" className="input" value={deadline}
              onChange={e => setDeadline(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="label">Card Color</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {BRAND_COLORS.map(c => (
                <button key={c} onClick={() => setBrandColor(c)} style={{
                  width: '28px', height: '28px', borderRadius: '50%', background: c,
                  border: brandColor === c ? '3px solid var(--text-1)' : '2px solid transparent',
                  cursor: 'pointer', padding: 0, outline: 'none', transition: 'var(--t-ui)',
                }} />
              ))}
            </div>
          </div>

          {/* Read-only fields — show for context */}
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)', padding: '12px 14px',
          }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Cannot be changed
            </div>
            <div style={{ display: 'flex', gap: '24px' }}>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)', marginBottom: '2px' }}>PROVIDER</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--text-2)' }}>
                  {client.cloud_provider?.toUpperCase()}
                </div>
              </div>
              {client.aws_external_id && (
                <div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)', marginBottom: '2px' }}>EXTERNAL ID</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-2)', wordBreak: 'break-all' }}>
                    {client.aws_external_id}
                  </div>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '12px' }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}