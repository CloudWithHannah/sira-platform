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

function generateExternalId(clientName) {
  const year = new Date().getFullYear();
  const random = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('');
  const safe = clientName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  return `SIRA-${safe}-${year}-${random}`;
}

/*
  FLOW:
  AWS:   Step 1 (details) → Step 2 (send instructions + save pending) → Step 3 (enter ARN) → Step 4 (success)
  Azure: Step 1 (details) → Step 2 (enter credentials + save active) → Step 4 (success)
*/

export default function OnboardClientModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  const [savedClientId, setSavedClientId] = useState(null);
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState('');

  // Step 1
  const [provider, setProvider]   = useState('aws');
  const [clientName, setClientName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [sector, setSector]       = useState(SECTORS[0]);
  const [brandColor, setBrandColor] = useState(BRAND_COLORS[0]);

  // AWS
  const [generatedExtId, setGeneratedExtId] = useState('');
  const [awsRoleArn, setAwsRoleArn] = useState('');

  // Azure
  const [azureTenantId, setAzureTenantId]     = useState('');
  const [azureClientId, setAzureClientId]     = useState('');
  const [azureClientSecret, setAzureClientSecret] = useState('');

  if (!isOpen) return null;

  const totalSteps = 4; // AWS: details→send→ARN→done | Azure: details→send→credentials→done

  const reset = () => {
    setStep(1); setProvider('aws'); setClientName(''); setContactEmail('');
    setSector(SECTORS[0]); setBrandColor(BRAND_COLORS[0]);
    setGeneratedExtId(''); setAwsRoleArn('');
    setAzureTenantId(''); setAzureClientId(''); setAzureClientSecret('');
    setError(''); setSaving(false); setCopied(''); setSavedClientId(null); setEmailSent(false); setEmailSending(false); setEmailError('');
  };

  const handleClose = () => { reset(); onClose(); };

  // Step 1 → Step 2
  const goToStep2 = () => {
    if (!clientName.trim() || !contactEmail.trim()) {
      setError('Client name and contact email are required.');
      return;
    }
    setError('');
    if (provider === 'aws') setGeneratedExtId(generateExternalId(clientName));
    setStep(2);
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  // AWS Step 2: save client as pending_setup, then send email
  const saveAsPending = async () => {
    setSaving(true);
    setError('');
    try {
      const { data, error: dbErr } = await supabase.from('clients').insert([{
        client_name: clientName.trim(),
        contact_email: contactEmail.trim(),
        cloud_provider: 'aws',
        aws_external_id: generatedExtId,
        aws_role_arn: null, // not yet — client will provide this
        sector, brand_color: brandColor,
        current_phase: 1,
        status: 'pending_setup',
        critical_findings: 0, high_findings: 0, medium_findings: 0,
        low_findings: 0, passed_controls: 0, ndpr_violations: 0, engineers_assigned: 0,
      }]).select('id').single();

      if (dbErr) throw dbErr;
      setSavedClientId(data.id);
      setSaving(false);
      return true;
    } catch (e) {
      setError(e.message || 'Failed to save. Try again.');
      setSaving(false);
      return false;
    }
  };

  const sendSetupEmail = async () => {
    setEmailSending(true);
    setEmailError('');
    try {
      const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
      const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

      const res = await fetch(`${supabaseUrl}/functions/v1/rapid-processor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey,
        },
        body: JSON.stringify({
          to: contactEmail,
          clientName,
          externalId: generatedExtId,
          provider,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to send email');

      setEmailSent(true);
    } catch (e) {
      setEmailError(e.message || 'Email failed. Please try again.');
    } finally {
      setEmailSending(false);
    }
  };

  // AWS Step 3: update the saved client with the ARN
  const saveArn = async () => {
    if (!awsRoleArn.trim()) {
      setError('Please enter the Role ARN the client sent you.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { error: dbErr } = await supabase
        .from('clients')
        .update({ aws_role_arn: awsRoleArn.trim(), status: 'active' })
        .eq('id', savedClientId);
      if (dbErr) throw dbErr;
      setStep(4);
    } catch (e) {
      setError(e.message || 'Failed to update. Try again.');
    } finally {
      setSaving(false);
    }
  };

  // Azure Step 2: save as pending_setup (before credentials)
  const saveAzureAsPending = async () => {
    setSaving(true);
    setError('');
    try {
      const { data, error: dbErr } = await supabase.from('clients').insert([{
        client_name: clientName.trim(),
        contact_email: contactEmail.trim(),
        cloud_provider: 'azure',
        azure_tenant_id: 'pending',
        azure_client_id: 'pending',
        azure_client_secret: 'pending',
        sector, brand_color: brandColor,
        current_phase: 1, status: 'pending_setup',
        critical_findings: 0, high_findings: 0, medium_findings: 0,
        low_findings: 0, passed_controls: 0, ndpr_violations: 0, engineers_assigned: 0,
      }]).select('id').single();
      if (dbErr) throw dbErr;
      setSavedClientId(data.id);
      setSaving(false);
      return true; // success
    } catch (e) {
      setError(e.message || 'Failed to save. Try again.');
      setSaving(false);
      return false; // failure
    }
  };

  // Azure Step 3: update with real credentials and activate
  const saveAzureCredentials = async () => {
    if (!azureTenantId.trim() || !azureClientId.trim() || !azureClientSecret.trim()) {
      setError('All Azure credential fields are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { error: dbErr } = await supabase
        .from('clients')
        .update({
          azure_tenant_id: azureTenantId.trim(),
          azure_client_id: azureClientId.trim(),
          azure_client_secret: azureClientSecret.trim(),
          status: 'active',
        })
        .eq('id', savedClientId);
      if (dbErr) throw dbErr;
      setStep(4);
    } catch (e) {
      setError(e.message || 'Failed to update. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const stepLabel = () => {
    if (provider === 'aws') {
      return ['', 'Client details', 'Send instructions', 'Enter Role ARN', 'Done'][step];
    }
    return ['', 'Client details', 'Azure credentials', 'Done'][step];
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>

        {/* Header */}
        <div className="modal-hd">
          <div>
            <div className="modal-title">
              {step === (provider === 'aws' ? 4 : 3)
                ? `${clientName} onboarded`
                : `Onboard New Client — Step ${step} of ${totalSteps}`}
            </div>
            <div style={{ display: 'flex', gap: '5px', marginTop: '7px' }}>
              {Array.from({ length: totalSteps }, (_, i) => i + 1).map(s => (
                <div key={s} style={{
                  width: s === step ? '20px' : '6px',
                  height: '3px', borderRadius: '2px',
                  background: s <= step ? 'var(--maroon)' : 'var(--border)',
                  transition: 'all 0.2s',
                }} />
              ))}
            </div>
          </div>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">

          {/* ══ STEP 1 — Client details (same for AWS + Azure) ══ */}
          {step === 1 && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Select the cloud provider and enter client details.
              </p>

              <div className="form-group">
                <label className="label">Cloud Provider</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {['aws', 'azure'].map(p => (
                    <button key={p} onClick={() => setProvider(p)} style={{
                      padding: '12px',
                      border: `1px solid ${provider === p ? 'var(--maroon)' : 'var(--border)'}`,
                      borderRadius: 'var(--r-md)',
                      background: provider === p ? 'var(--maroon)' : 'var(--surface-2)',
                      color: provider === p ? '#F0EDE8' : 'var(--text-2)',
                      fontFamily: 'var(--mono)', fontSize: '13px', fontWeight: 600,
                      letterSpacing: '0.05em', cursor: 'pointer', transition: 'var(--t-ui)',
                    }}>
                      {p === 'aws' ? 'AWS' : 'Azure'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="label">Client Name</label>
                <input type="text" className="input" value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="e.g., Moniepoint, Zenith Bank, MTN Nigeria" />
              </div>

              <div className="form-group">
                <label className="label">Contact Email</label>
                <input type="email" className="input" value={contactEmail}
                  onChange={e => setContactEmail(e.target.value)}
                  placeholder="security@client.com" />
              </div>

              <div className="form-group">
                <label className="label">Sector</label>
                <select className="input" value={sector} onChange={e => setSector(e.target.value)}>
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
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

              {error && <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px' }}>{error}</div>}
            </div>
          )}

          {/* ══ STEP 2 — AWS: Send instructions ══ */}
          {step === 2 && provider === 'aws' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Send these setup instructions to <strong style={{ color: 'var(--text-1)' }}>{clientName}</strong>. They need to create an IAM role and send you the ARN before you can run any scans.
              </p>

              {/* External ID */}
              <div className="form-group">
                <label className="label">External ID — included in the email</label>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--r-md)', padding: '10px 12px',
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--green)', flex: 1, wordBreak: 'break-all' }}>
                    {generatedExtId}
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => copyText(generatedExtId, 'extid')} style={{ flexShrink: 0 }}>
                    {copied === 'extid' ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Instructions preview */}
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--r-md)', padding: '14px', marginBottom: '16px',
              }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '10px', textTransform: 'uppercase' }}>
                  What the client will receive
                </div>
                <ol style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: '1.8', paddingLeft: '18px', margin: 0 }}>
                  <li>AWS Console → IAM → Roles → Create Role</li>
                  <li>Trusted entity: Another AWS account (ID: <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-1)' }}>123456789012</span>)</li>
                  <li>✓ Require external ID: <span style={{ fontFamily: 'var(--mono)', color: 'var(--green)', fontSize: '11px' }}>{generatedExtId}</span></li>
                  <li>Attach: SecurityAudit + ViewOnlyAccess</li>
                  <li>Name: <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-1)' }}>EthnosSIRA-ReadOnly</span></li>
                  <li>Send the Role ARN back to security@ethnoscyber.com</li>
                </ol>
              </div>

              {/* Send email button */}
              <button
                className="btn btn-primary"
                onClick={sendSetupEmail}
                disabled={emailSending || emailSent}
                style={{ width: '100%', justifyContent: 'center', marginBottom: '10px',
                  background: emailSent ? 'var(--green-bg)' : undefined,
                  color: emailSent ? 'var(--green)' : undefined,
                  borderColor: emailSent ? 'var(--green-border)' : undefined,
                }}
              >
                {emailSent ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Email sent to {contactEmail}
                  </>
                ) : emailSending ? (
                  'Sending…'
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                    Send setup instructions to {contactEmail}
                  </>
                )}
              </button>

              {emailError && (
                <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginBottom: '10px', textAlign: 'center' }}>
                  {emailError}
                </div>
              )}

              {emailSent && (
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', textAlign: 'center', lineHeight: '1.5' }}>
                  Instructions sent. Once the client sends back the Role ARN, click Continue.
                </p>
              )}

              {error && <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '12px' }}>{error}</div>}
            </div>
          )}

          {/* ══ STEP 3 — AWS: Enter Role ARN ══ */}
          {step === 3 && provider === 'aws' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Once <strong style={{ color: 'var(--text-1)' }}>{clientName}</strong> sends you the Role ARN, enter it below to activate the engagement.
              </p>

              <div className="form-group">
                <label className="label">Role ARN</label>
                <input
                  type="text"
                  className="input"
                  style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={awsRoleArn}
                  onChange={e => setAwsRoleArn(e.target.value)}
                  placeholder="arn:aws:iam::123456789012:role/EthnosSIRA-ReadOnly"
                  autoFocus
                />
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', marginTop: '5px' }}>
                  Format: arn:aws:iam::ACCOUNT_ID:role/EthnosSIRA-ReadOnly
                </p>
              </div>

              {/* Status reminder */}
              <div style={{
                background: 'var(--blue-bg)', border: '1px solid var(--blue-border)',
                borderRadius: 'var(--r-md)', padding: '10px 14px',
              }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--blue)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Pending setup
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: '1.5' }}>
                  {clientName} has been saved and appears in the hub as <strong style={{ color: 'var(--text-1)' }}>Pending Setup</strong>. It becomes Active once you save the ARN here.
                </div>
              </div>

              {error && <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '12px' }}>{error}</div>}
            </div>
          )}

          {/* ══ STEP 2 — Azure: Send instructions ══ */}
          {step === 2 && provider === 'azure' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Send these setup instructions to <strong style={{ color: 'var(--text-1)' }}>{clientName}</strong>. They need to create an App Registration and send you the credentials before you can run any scans.
              </p>

              {/* Instructions preview */}
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--r-md)', padding: '14px', marginBottom: '16px',
              }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '10px', textTransform: 'uppercase' }}>
                  What the client will receive
                </div>
                <ol style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: '1.8', paddingLeft: '18px', margin: 0 }}>
                  <li>Azure Portal → App Registrations → New Registration</li>
                  <li>Name: <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-1)' }}>EthnosSIRA-ReadOnly</span></li>
                  <li>API Permissions: Reader (Subscription scope)</li>
                  <li>Certificates &amp; Secrets → New client secret</li>
                  <li>Note the Tenant ID, Client ID, and Secret value</li>
                  <li>Send all three to security@ethnoscyber.com</li>
                </ol>
              </div>

              {/* Send email button */}
              <button
                className="btn btn-primary"
                onClick={sendSetupEmail}
                disabled={emailSending || emailSent}
                style={{ width: '100%', justifyContent: 'center', marginBottom: '10px',
                  background: emailSent ? 'var(--green-bg)' : undefined,
                  color: emailSent ? 'var(--green)' : undefined,
                  borderColor: emailSent ? 'var(--green-border)' : undefined,
                }}
              >
                {emailSent ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Email sent to {contactEmail}
                  </>
                ) : emailSending ? (
                  'Sending…'
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                    Send setup instructions to {contactEmail}
                  </>
                )}
              </button>

              {emailError && (
                <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginBottom: '10px', textAlign: 'center' }}>
                  {emailError}
                </div>
              )}

              {emailSent && (
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', textAlign: 'center', lineHeight: '1.5' }}>
                  Instructions sent. Once the client sends back their credentials, click Continue.
                </p>
              )}

              {error && <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '12px' }}>{error}</div>}
            </div>
          )}

          {/* ══ STEP 3 — Azure: Enter credentials ══ */}
          {step === 3 && provider === 'azure' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px', lineHeight: '1.6' }}>
                Once <strong style={{ color: 'var(--text-1)' }}>{clientName}</strong> sends you the credentials, enter them below to activate the engagement.
              </p>

              <div className="form-group">
                <label className="label">Tenant ID</label>
                <input type="text" className="input" style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureTenantId} onChange={e => setAzureTenantId(e.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoFocus />
              </div>

              <div className="form-group">
                <label className="label">Client ID (App Registration)</label>
                <input type="text" className="input" style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureClientId} onChange={e => setAzureClientId(e.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
              </div>

              <div className="form-group">
                <label className="label">Client Secret</label>
                <input type="password" className="input" style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}
                  value={azureClientSecret} onChange={e => setAzureClientSecret(e.target.value)}
                  placeholder="••••••••••••••••••••••" />
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', marginTop: '5px' }}>
                  Stored encrypted. Never shared with third parties.
                </p>
              </div>

              <div style={{
                background: 'var(--blue-bg)', border: '1px solid var(--blue-border)',
                borderRadius: 'var(--r-md)', padding: '10px 14px',
              }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--blue)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Pending setup
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: '1.5' }}>
                  {clientName} has been saved and appears in the hub as <strong style={{ color: 'var(--text-1)' }}>Pending Setup</strong>. It becomes Active once you save the credentials here.
                </div>
              </div>

              {error && <div style={{ color: 'var(--red)', fontFamily: 'var(--mono)', fontSize: '11px', marginTop: '12px' }}>{error}</div>}
            </div>
          )}

          {/* ══ STEP 4 / Final — Success ══ */}
          {step === 4 && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '50%',
                background: 'var(--green-bg)', border: '1px solid var(--green-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '8px' }}>
                {clientName} is live
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: '1.6', marginBottom: '24px' }}>
                The engagement is active in the hub. You can now run the first scan from the client workspace.
              </div>
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '12px 16px', textAlign: 'left' }}>
                {[
                  { label: 'PROVIDER', value: provider.toUpperCase() },
                  { label: 'SECTOR',   value: sector },
                  { label: 'STATUS',   value: 'Active', color: 'var(--green)' },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)' }}>{row.label}</span>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: row.color || 'var(--text-1)' }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">

          {/* Step 1 */}
          {step === 1 && (
            <>
              <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
              <button className="btn btn-primary" onClick={goToStep2}>
                Next: {provider === 'aws' ? 'Send instructions' : 'Enter credentials'}
              </button>
            </>
          )}

          {/* Step 2 — AWS */}
          {step === 2 && provider === 'aws' && (
            <>
              <button className="btn btn-ghost" onClick={() => { setError(''); setStep(1); }}>Back</button>
              <button
                className="btn btn-primary"
                onClick={async () => {
                  if (savedClientId) { setStep(3); return; }
                  const ok = await saveAsPending();
                  if (ok) setStep(3);
                }}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Continue — I\'ve sent the email'}
              </button>
            </>
          )}

          {/* Step 3 — AWS: enter ARN */}
          {step === 3 && provider === 'aws' && (
            <>
              <button className="btn btn-ghost" onClick={() => { setError(''); setStep(2); }}>Back</button>
              <button className="btn btn-primary" onClick={saveArn} disabled={saving}>
                {saving ? 'Saving…' : 'Save ARN & activate'}
              </button>
            </>
          )}

          {/* Step 2 — Azure: send instructions */}
          {step === 2 && provider === 'azure' && (
            <>
              <button className="btn btn-ghost" onClick={() => { setError(''); setStep(1); }}>Back</button>
              <button
                className="btn btn-primary"
                onClick={async () => {
                  if (savedClientId) { setStep(3); return; }
                  const ok = await saveAzureAsPending();
                  if (ok) setStep(3);
                }}
                disabled={saving}
              >
                {saving ? 'Saving…' : "Continue — I've sent the email"}
              </button>
            </>
          )}

          {/* Step 3 — Azure: enter credentials */}
          {step === 3 && provider === 'azure' && (
            <>
              <button className="btn btn-ghost" onClick={() => { setError(''); setStep(2); }}>Back</button>
              <button className="btn btn-primary" onClick={saveAzureCredentials} disabled={saving}>
                {saving ? 'Saving…' : 'Save credentials & activate'}
              </button>
            </>
          )}

          {/* Final success step */}
          {step === 4 && (
            <button className="btn btn-primary" onClick={handleClose} style={{ width: '100%' }}>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}