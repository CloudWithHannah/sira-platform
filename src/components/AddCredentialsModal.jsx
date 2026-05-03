import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AddCredentialsModal({ isOpen, onClose, client, onSaved }) {
  const [awsRoleArn, setAwsRoleArn] = useState('');
  const [azureTenantId, setAzureTenantId] = useState('');
  const [azureClientId, setAzureClientId] = useState('');
  const [azureClientSecret, setAzureClientSecret] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setAwsRoleArn(''); setAzureTenantId('');
    setAzureClientId(''); setAzureClientSecret('');
    setError(''); onClose();
  };

  const handleSave = async () => {
    setError('');
    const isAws = client.cloud_provider === 'aws';
    const isAzure = client.cloud_provider === 'azure';

    if (isAws && !awsRoleArn.trim()) {
      setError('Role ARN is required.');
      return;
    }
    if (isAzure && (!azureTenantId.trim() || !azureClientId.trim() || !azureClientSecret.trim())) {
      setError('All three Azure credential fields are required.');
      return;
    }

    setSaving(true);
    try {
      const updates = { status: 'active' };
      if (isAws) updates.aws_role_arn = awsRoleArn.trim();
      if (isAzure) {
        updates.azure_tenant_id = azureTenantId.trim();
        updates.azure_client_id = azureClientId.trim();
        updates.azure_client_secret = azureClientSecret.trim();
      }

      const { error: dbErr } = await supabase
        .from('clients')
        .update(updates)
        .eq('id', client.id);
      if (dbErr) throw dbErr;
      onSaved();
      handleClose();
    } catch (e) {
      setError(e.message || 'Failed to save. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="modal-hd">
          <div className="modal-title">
            Add {client.cloud_provider === 'aws' ? 'AWS' : 'Azure'} credentials
          </div>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
            {client.cloud_provider === 'aws'
              ? `Enter the Role ARN that ${client.client_name} sent you. This activates the engagement and allows scans to run.`
              : `Enter the Azure credentials that ${client.client_name} sent you. This activates the engagement and allows scans to run.`
            }
          </p>

          {/* AWS */}
          {client.cloud_provider === 'aws' && (
            <>
              <div className="form-group">
                <label className="label">External ID (for reference)</label>
                <div style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--r-md)', padding: '10px 12px',
                  fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--green)',
                  wordBreak: 'break-all',
                }}>
                  {client.aws_external_id}
                </div>
              </div>
              <div className="form-group">
                <label className="label">Role ARN</label>
                <input
                  type="text" className="input"
                  style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={awsRoleArn} onChange={e => setAwsRoleArn(e.target.value)}
                  placeholder="arn:aws:iam::123456789012:role/EthnosSIRA-ReadOnly"
                  autoFocus
                />
              </div>
            </>
          )}

          {/* Azure */}
          {client.cloud_provider === 'azure' && (
            <>
              <div className="form-group">
                <label className="label">Tenant ID</label>
                <input type="text" className="input"
                  style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureTenantId} onChange={e => setAzureTenantId(e.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoFocus />
              </div>
              <div className="form-group">
                <label className="label">Client ID (App Registration)</label>
                <input type="text" className="input"
                  style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureClientId} onChange={e => setAzureClientId(e.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
              </div>
              <div className="form-group">
                <label className="label">Client Secret</label>
                <input type="password" className="input"
                  style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureClientSecret} onChange={e => setAzureClientSecret(e.target.value)}
                  placeholder="••••••••••••••••••••••" />
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', marginTop: '5px' }}>
                  Stored encrypted. Never shared with third parties.
                </p>
              </div>
            </>
          )}

          {error && (
            <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px' }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save & activate'}
          </button>
        </div>
      </div>
    </div>
  );
}