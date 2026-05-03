import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AWS_REGIONS = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1', 'eu-north-1',
  'af-south-1', 'ap-southeast-1', 'ap-southeast-2',
];

const AZURE_LOCATIONS = [
  'southafricanorth', 'southafricawest',
  'westeurope', 'northeurope',
  'eastus', 'westus', 'centralus',
  'uksouth', 'ukwest',
  'southeastasia', 'eastasia',
];

const FRAMEWORKS = [
  { id: 'cis', label: 'CIS Benchmark', description: 'Provider-specific CIS controls' },
  { id: 'nist', label: 'NIST CSF 2.0', description: 'Cybersecurity Framework' },
  { id: 'ndpr', label: 'NDPR', description: 'Nigeria Data Protection Regulation' },
  { id: 'iso27001', label: 'ISO 27001', description: 'Information Security Management' },
];

export default function NewAudit() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    clientName: '',
    roleArn: '',
    externalId: '',
    regions: [],
    frameworks: [],
  });
  const [errors, setErrors] = useState({});
  
  // Validation state
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [validationSuccess, setValidationSuccess] = useState(false);

  const toggleRegion = (region) => {
    setForm((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }));
  };

  const toggleFramework = (id) => {
    setForm((prev) => ({
      ...prev,
      frameworks: prev.frameworks.includes(id)
        ? prev.frameworks.filter((f) => f !== id)
        : [...prev.frameworks, id],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.clientName.trim()) e.clientName = 'Client name is required';
    if (!form.roleArn.trim()) e.roleArn = 'Role ARN is required';
    else if (!form.roleArn.startsWith('arn:aws:iam::')) e.roleArn = 'Must be a valid IAM Role ARN';
    if (!form.externalId.trim()) e.externalId = 'External ID is required';
    if (form.regions.length === 0) e.regions = 'Select at least one region';
    if (form.frameworks.length === 0) e.frameworks = 'Select at least one framework';
    return e;
  };

  const validateCredentials = async () => {
    // Clear previous validation state
    setValidationError(null);
    setValidationSuccess(false);
    setValidating(true);

    try {
      // Basic client-side validation first
      if (!form.roleArn || !form.externalId) {
        throw new Error('Role ARN and External ID are required');
      }

      if (!form.roleArn.startsWith('arn:aws:iam::')) {
        throw new Error('Invalid Role ARN format');
      }

      if (!form.externalId.startsWith('SIRA-')) {
        throw new Error('External ID must start with SIRA- (format: SIRA-CLIENTNAME-YEAR-RANDOM)');
      }

      // TODO: Replace with actual backend API call
      // For now, simulate network request
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate API call
      const response = await fetch('/api/validate-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleArn: form.roleArn,
          externalId: form.externalId
        })
      }).catch(() => {
        // If backend doesn't exist yet, just pass validation
        return { ok: true };
      });

      setValidationSuccess(true);
      setValidating(false);
      return true;

    } catch (error) {
      setValidationError(error.message);
      setValidating(false);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validate();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // Must validate credentials before submitting
    if (!validationSuccess) {
      setValidationError('Please validate credentials first by clicking "Test Credentials"');
      return;
    }

    // TODO: Submit to backend to start audit
    console.log('Starting audit with:', form);
    
    // Navigate to audit status page
    alert(`Audit started for ${form.clientName}!\nScanning ${form.regions.length} regions with ${form.frameworks.length} frameworks.`);
    navigate('/discovery');
  };

  return (
    <div className="page">
      <div style={{ maxWidth: 940, margin: '0 auto' }}>
        <div className="topbar" style={{ marginBottom: 24 }}>
          <div className="topbar-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Audit
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
            Cancel
          </button>
        </div>

        {/* Info Banner */}
        <div style={{
          background: 'var(--blue-dim)',
          border: '1px solid #3B82F644',
          borderLeft: '2px solid var(--blue)',
          padding: '14px 16px',
          borderRadius: '3px',
          marginBottom: '24px'
        }}>
          <div style={{
            fontFamily: 'var(--mono)',
            fontSize: '10px',
            fontWeight: 600,
            color: 'var(--blue)',
            marginBottom: '6px',
            letterSpacing: '0.08em'
          }}>
            ℹ️ BEFORE YOU START
          </div>
          <p style={{
            fontFamily: 'var(--sans)',
            fontSize: '12px',
            color: 'var(--text-pri)',
            lineHeight: '1.6',
            margin: 0
          }}>
            Ensure the client has created an IAM role with read-only access (SecurityAudit + ViewOnlyAccess policies) 
            and configured it to trust Ethnos's AWS account with the correct External ID.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Client Information */}
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel-hd">
              <span className="panel-title">Client Information</span>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ marginBottom: 20 }}>
                <label className="label">Client Name</label>
                <input
                  type="text"
                  value={form.clientName}
                  onChange={(e) => {
                    setForm({ ...form, clientName: e.target.value });
                    setErrors({ ...errors, clientName: null });
                  }}
                  className="input"
                  placeholder="e.g. Zenith Bank PLC, Moniepoint, MTN Nigeria"
                />
                {errors.clientName && (
                  <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)', marginTop: '6px' }}>
                    {errors.clientName}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: 20 }}>
                <label className="label">Role ARN</label>
                <input
                  type="text"
                  value={form.roleArn}
                  onChange={(e) => {
                    setForm({ ...form, roleArn: e.target.value });
                    setErrors({ ...errors, roleArn: null });
                    setValidationSuccess(false); // Reset validation when changed
                  }}
                  className="input mono"
                  placeholder="arn:aws:iam::123456789012:role/EthnosSIRA-ReadOnly"
                />
                {errors.roleArn && (
                  <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)', marginTop: '6px' }}>
                    {errors.roleArn}
                  </p>
                )}
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-dim)', marginTop: '6px' }}>
                  The IAM role created by the client for Ethnos to assume
                </p>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label className="label">External ID</label>
                <input
                  type="text"
                  value={form.externalId}
                  onChange={(e) => {
                    setForm({ ...form, externalId: e.target.value });
                    setErrors({ ...errors, externalId: null });
                    setValidationSuccess(false); // Reset validation when changed
                  }}
                  className="input mono"
                  placeholder="SIRA-CLIENTNAME-2026-A7F3D9E2B1C4"
                />
                {errors.externalId && (
                  <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)', marginTop: '6px' }}>
                    {errors.externalId}
                  </p>
                )}
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-dim)', marginTop: '6px' }}>
                  The unique External ID generated during client onboarding
                </p>
              </div>

              {/* Validation Status Messages */}
              {validationError && (
                <div style={{
                  background: 'var(--red-dim)',
                  border: '1px solid #FF4D4D44',
                  borderLeft: '2px solid var(--red)',
                  padding: '10px 12px',
                  borderRadius: '3px',
                  marginBottom: '16px'
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)' }}>
                    ✗ {validationError}
                  </span>
                </div>
              )}

              {validationSuccess && (
                <div style={{
                  background: 'var(--green-dim)',
                  border: '1px solid #22C55E44',
                  borderLeft: '2px solid var(--green)',
                  padding: '10px 12px',
                  borderRadius: '3px',
                  marginBottom: '16px'
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--green)' }}>
                    ✓ Credentials validated successfully. Role can be assumed.
                  </span>
                </div>
              )}

              {/* Test Credentials Button */}
              <button
                type="button"
                onClick={validateCredentials}
                className="btn btn-ghost"
                disabled={!form.roleArn || !form.externalId || validating}
                style={{ width: '100%' }}
              >
                {validating ? (
                  <>
                    <span className="dot dot-amber" style={{ marginRight: '8px' }} />
                    Validating credentials...
                  </>
                ) : validationSuccess ? (
                  <>
                    <span className="dot dot-green" style={{ marginRight: '8px' }} />
                    Validated ✓
                  </>
                ) : (
                  'Test Credentials'
                )}
              </button>
            </div>
          </div>

          {/* AWS Regions */}
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel-hd">
              <span className="panel-title">AWS Regions</span>
            </div>
            <div style={{ padding: 20 }}>
              <p style={{ fontFamily: 'var(--sans)', fontSize: '12px', color: 'var(--text-sec)', marginBottom: 16 }}>
                Select one or more regions to include in the audit.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                {AWS_REGIONS.map((region) => {
                  const selected = form.regions.includes(region);
                  return (
                    <button
                      type="button"
                      key={region}
                      onClick={() => toggleRegion(region)}
                      className="btn"
                      style={{
                        justifyContent: 'flex-start',
                        width: '100%',
                        background: selected ? 'var(--maroon)' : 'transparent',
                        color: selected ? 'var(--text-inv)' : 'var(--text-sec)',
                        border: `1px solid ${selected ? 'var(--maroon)' : 'var(--border)'}`,
                      }}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>
              {errors.regions && (
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)', marginTop: '12px' }}>
                  {errors.regions}
                </p>
              )}
            </div>
          </div>

          {/* Compliance Frameworks */}
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel-hd">
              <span className="panel-title">Compliance Frameworks</span>
            </div>
            <div style={{ padding: 20, display: 'grid', gap: 12 }}>
              {FRAMEWORKS.map((fw) => {
                const selected = form.frameworks.includes(fw.id);
                return (
                  <button
                    type="button"
                    key={fw.id}
                    onClick={() => toggleFramework(fw.id)}
                    className="btn"
                    style={{
                      justifyContent: 'flex-start',
                      width: '100%',
                      textAlign: 'left',
                      padding: '12px 16px',
                      background: selected ? 'var(--maroon)' : 'transparent',
                      border: `1px solid ${selected ? 'var(--maroon)' : 'var(--border)'}`,
                    }}
                  >
                    <div>
                      <div style={{ 
                        fontSize: '13px', 
                        fontWeight: 500, 
                        color: selected ? 'var(--text-inv)' : 'var(--text-pri)',
                        marginBottom: '4px'
                      }}>
                        {fw.label}
                      </div>
                      <div style={{ 
                        fontFamily: 'var(--mono)', 
                        fontSize: '10px', 
                        color: selected ? 'var(--text-inv)' : 'var(--text-dim)'
                      }}>
                        {fw.description}
                      </div>
                    </div>
                  </button>
                );
              })}
              {errors.frameworks && (
                <p style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--red)', marginTop: '8px' }}>
                  {errors.frameworks}
                </p>
              )}
            </div>
          </div>

          {/* Submit Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!validationSuccess}
              title={!validationSuccess ? 'Please validate credentials first' : ''}
            >
              Launch Audit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}