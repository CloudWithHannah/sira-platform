import React from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggleAnimated from '../components/ThemeToggleAnimated';

const METRICS = [
  { label: 'Risk Score',       val: '68',  unit: '/100', cls: 'red',   delta: '+4 since last scan' },
  { label: 'Critical Findings',val: '12',  unit: '',     cls: 'red',   delta: '3 new this week' },
  { label: 'Controls Passed',  val: '265', unit: '',     cls: 'green', delta: '312 total checked' },
  { label: 'NDPR Violations',  val: '4',   unit: '',     cls: 'amber', delta: '2 unresolved' },
];

const RECENT_FINDINGS = [
  { id: 'F-0041', sev: 'CRITICAL', resource: 's3://client-uploads-prod',    title: 'S3 bucket publicly accessible',      assigned: 'A. Eze',     conflict: false },
  { id: 'F-0040', sev: 'CRITICAL', resource: 'lambda:fn-payment-processor', title: 'Environment variable SECRET_KEY exposed', assigned: null,     conflict: false },
  { id: 'F-0039', sev: 'HIGH',     resource: 'sg-0a1b2c3d',                 title: '0.0.0.0/0 ingress on port 22',       assigned: 'B. Okonkwo', conflict: true  },
  { id: 'F-0038', sev: 'HIGH',     resource: 'rds:db-prod-01',              title: 'RDS snapshot set to public',         assigned: 'A. Eze',     conflict: false },
  { id: 'F-0037', sev: 'HIGH',     resource: 'iam::root',                   title: '3 IAM users without MFA enabled',    assigned: null,         conflict: false },
  { id: 'F-0036', sev: 'MEDIUM',   resource: 'guardduty::eu-west-1',        title: '14 GuardDuty findings unresolved',   assigned: 'C. Nwosu',   conflict: false },
];

const SCAN_STATUS = [
  { name: 'ScoutSuite',   pct: 100, status: 'Complete',   ok: true  },
  { name: 'Prowler',      pct: 100, status: 'Complete',   ok: true  },
  { name: 'CloudMapper',  pct: 68,  status: 'Running',    ok: true  },
  { name: 'Report Gen',   pct: 0,   status: 'Queued',     ok: false },
];

export default function Dashboard() {
  const navigate = useNavigate();

  const handleExport = () => {
    window.print();
  };

  const handleRunScan = () => {
    navigate('/new-audit');
  };

  return (
    <>
      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" aria-hidden="true">
            <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z" />
          </svg>
          Dashboard
          <span className="badge badge-live">
            <span className="dot dot-green" />
            LIVE
          </span>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm" onClick={handleExport}>Export PDF</button>
          <button className="btn btn-primary btn-sm" onClick={handleRunScan}>Run New Scan</button>
          <ThemeToggleAnimated />
        </div>
      </div>

      <div className="page">
        {/* Metrics */}
        <div className="metric-grid">
          {METRICS.map(m => (
            <div className="metric-card" key={m.label}>
              <div className="metric-label">{m.label}</div>
              <div className={`metric-val ${m.cls}`}>
                {m.val}
                {m.unit && <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-dim)' }}>{m.unit}</span>}
              </div>
              <div className="metric-delta">
                <span className="dot dot-dim" />
                {m.delta}
              </div>
            </div>
          ))}
        </div>

        {/* Two column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 12 }}>

          {/* Recent findings */}
          <div className="panel">
            <div className="panel-hd">
              <span className="panel-title">Recent Findings</span>
              <button className="btn btn-ghost btn-sm">View All</button>
            </div>
            <table className="sira-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Severity</th>
                  <th>Finding</th>
                  <th>Resource</th>
                  <th>Assigned</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_FINDINGS.map(f => (
                  <tr key={f.id}>
                    <td className="mono" style={{ color: 'var(--text-dim)' }}>{f.id}</td>
                    <td><span className={`sev sev-${f.sev}`}>{f.sev}</span></td>
                    <td className="pri">
                      {f.title}
                      {f.conflict && (
                        <span className="badge badge-conflict" style={{ marginLeft: 6 }}>
                          CONFLICT
                        </span>
                      )}
                    </td>
                    <td className="mono" style={{ fontSize: 10 }}>{f.resource}</td>
                    <td style={{ color: f.assigned ? 'var(--text-sec)' : 'var(--text-dim)', fontSize: 11 }}>
                      {f.assigned ?? 'Unassigned'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Scan status */}
          <div className="panel">
            <div className="panel-hd">
              <span className="panel-title">Scan Status</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)' }}>
                af-south-1
              </span>
            </div>
            <div style={{ padding: '8px 0' }}>
              {SCAN_STATUS.map(s => (
                <div key={s.name} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-dim)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`dot dot-${s.pct === 100 ? 'green' : s.pct > 0 ? 'amber' : 'dim'}`} />
                      <span style={{ fontSize: 12, color: 'var(--text-pri)', fontWeight: 500 }}>{s.name}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)' }}>
                      {s.status}
                    </span>
                  </div>
                  <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${s.pct}%`,
                      background: s.pct === 100 ? 'var(--green)' : s.pct > 0 ? 'var(--maroon)' : 'transparent',
                      transition: 'width 0.4s ease',
                    }} />
                  </div>
                </div>
              ))}
            </div>
            {/* Quick risk breakdown */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
              <div className="panel-title" style={{ marginBottom: 10 }}>Risk Breakdown</div>
              {[
                { lbl: 'CRITICAL', count: 12, color: 'var(--red)',   w: 38 },
                { lbl: 'HIGH',     count: 18, color: 'var(--amber)', w: 58 },
                { lbl: 'MEDIUM',   count: 34, color: 'var(--blue)',  w: 78 },
                { lbl: 'LOW',      count: 47, color: 'var(--text-dim)', w: 100 },
              ].map(r => (
                <div key={r.lbl} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
                      {r.lbl}
                    </span>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: r.color }}>{r.count}</span>
                  </div>
                  <div style={{ height: 2, background: 'var(--border)', borderRadius: 1 }}>
                    <div style={{ height: '100%', width: `${r.w}%`, background: r.color, opacity: 0.7 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
