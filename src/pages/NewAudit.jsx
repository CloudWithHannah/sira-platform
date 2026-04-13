import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AWS_REGIONS = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1',
  'af-south-1', 'ap-southeast-1', 'ap-southeast-2',
];

const FRAMEWORKS = [
  { id: 'cis', label: 'CIS AWS Foundations Benchmark', description: 'Center for Internet Security controls' },
  { id: 'soc2', label: 'SOC 2 Type II', description: 'Service Organization Control 2' },
  { id: 'pci', label: 'PCI-DSS v4.0', description: 'Payment Card Industry Data Security Standard' },
  { id: 'nist', label: 'NIST CSF 2.0', description: 'Cybersecurity Framework' },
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length > 0) {
      setErrors(e2);
      return;
    }
    navigate('/audit-status/new');
  };

  return (
    <div className="page">
      <div style={{ maxWidth: 940, margin: '0 auto' }}>
        <div className="topbar" style={{ marginBottom: 24 }}>
          <div className="topbar-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4h16v16H4z" />
            </svg>
            New Audit
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
            Cancel
          </button>
        </div>

        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-hd">
            <span className="panel-title">Configure new audit</span>
          </div>
          <div style={{ padding: 20 }}>
            <p className="text-sm text-[#94A3B8]">Configure the AWS role and scan options for a new client audit.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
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
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  className="input"
                  placeholder="e.g. Zenith Bank PLC"
                />
                {errors.clientName && <p className="text-xs text-[#EF4444] mt-1">{errors.clientName}</p>}
              </div>

              <div style={{ marginBottom: 20 }}>
                <label className="label">Role ARN</label>
                <input
                  type="text"
                  value={form.roleArn}
                  onChange={(e) => setForm({ ...form, roleArn: e.target.value })}
                  className="input mono"
                  placeholder="arn:aws:iam::123456789012:role/SIRARole"
                />
                {errors.roleArn && <p className="text-xs text-[#EF4444] mt-1">{errors.roleArn}</p>}
              </div>

              <div>
                <label className="label">External ID</label>
                <input
                  type="text"
                  value={form.externalId}
                  onChange={(e) => setForm({ ...form, externalId: e.target.value })}
                  className="input mono"
                  placeholder="ethnos-ext-a1b2c3d4"
                />
                {errors.externalId && <p className="text-xs text-[#EF4444] mt-1">{errors.externalId}</p>}
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel-hd">
              <span className="panel-title">AWS Regions</span>
            </div>
            <div style={{ padding: 20 }}>
              <p className="text-xs text-[#94A3B8] mb-4">Select one or more regions to include in the audit.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                {AWS_REGIONS.map((region) => {
                  const selected = form.regions.includes(region);
                  return (
                    <button
                      type="button"
                      key={region}
                      onClick={() => toggleRegion(region)}
                      className={`btn btn-ghost ${selected ? 'btn-primary' : ''}`}
                      style={{ justifyContent: 'flex-start', width: '100%', whiteSpace: 'normal' }}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>
              {errors.regions && <p className="text-xs text-[#EF4444] mt-3">{errors.regions}</p>}
            </div>
          </div>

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
                    className={`btn ${selected ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ justifyContent: 'start', width: '100%', textAlign: 'left' }}
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{fw.label}</div>
                      <div className="text-xs text-[#94A3B8]" style={{ marginTop: 4 }}>{fw.description}</div>
                    </div>
                  </button>
                );
              })}
              {errors.frameworks && <p className="text-xs text-[#EF4444] mt-3">{errors.frameworks}</p>}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Run Audit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
