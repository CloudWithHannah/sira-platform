/* ─────────────────────────────────────────────────────────────
   DR Testing page
──────────────────────────────────────────────────────────────*/
import React, { useState } from 'react';

const DR_TESTS = [
  { id: 'DR-007', name: 'RDS Failover Simulation',       status: 'Passed',  rto: '4m 12s', rpo: '00s',   last: '2024-01-10', region: 'eu-west-1' },
  { id: 'DR-006', name: 'EC2 Auto-recovery Trigger',     status: 'Passed',  rto: '8m 44s', rpo: '5m',    last: '2024-01-08', region: 'us-east-1' },
  { id: 'DR-005', name: 'S3 Cross-region Replication',   status: 'Failed',  rto: 'N/A',    rpo: '22m',   last: '2024-01-05', region: 'af-south-1' },
  { id: 'DR-004', name: 'VPC Route Table Failover',      status: 'Passed',  rto: '1m 03s', rpo: '00s',   last: '2024-01-03', region: 'eu-west-1' },
  { id: 'DR-003', name: 'Lambda Concurrent Limit Test',  status: 'Running', rto: 'TBD',    rpo: 'TBD',   last: 'In progress', region: 'eu-west-1' },
];

export function DRTesting() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15" />
          </svg>
          DR Testing
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm">Schedule Test</button>
          <button className="btn btn-primary btn-sm">Run Failover Test</button>
        </div>
      </div>

      <div className="page">
        {/* Target metrics */}
        <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          {[
            { label: 'RTO Target',      val: '15m',  cls: '',      delta: 'Recovery Time Objective' },
            { label: 'RPO Target',      val: '5m',   cls: '',      delta: 'Recovery Point Objective' },
            { label: 'Tests Passed',    val: '3/4',  cls: 'green', delta: 'Last 30 days' },
          ].map(m => (
            <div className="metric-card" key={m.label}>
              <div className="metric-label">{m.label}</div>
              <div className={`metric-val ${m.cls}`}>{m.val}</div>
              <div className="metric-delta">{m.delta}</div>
            </div>
          ))}
        </div>

        <div className="section-hd">
          <span className="section-title">DR Test Results</span>
        </div>

        <div className="panel">
          <table className="sira-table">
            <thead>
              <tr>
                <th>Test ID</th>
                <th>Scenario</th>
                <th>Region</th>
                <th>Status</th>
                <th>RTO Achieved</th>
                <th>RPO Achieved</th>
                <th>Last Run</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {DR_TESTS.map(t => (
                <tr key={t.id}>
                  <td className="mono" style={{ color: 'var(--text-dim)' }}>{t.id}</td>
                  <td className="pri">{t.name}</td>
                  <td className="mono" style={{ fontSize: 10 }}>{t.region}</td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span className={`dot dot-${
                        t.status === 'Passed' ? 'green' :
                        t.status === 'Failed' ? 'red' : 'amber'
                      }`} />
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-sec)' }}>
                        {t.status}
                      </span>
                    </span>
                  </td>
                  <td className="mono" style={{
                    fontSize: 11,
                    color: t.status === 'Failed' ? 'var(--red)' : t.status === 'Running' ? 'var(--amber)' : 'var(--green)',
                  }}>
                    {t.rto}
                  </td>
                  <td className="mono" style={{
                    fontSize: 11,
                    color: t.rpo === '00s' ? 'var(--green)' : t.rpo === 'TBD' ? 'var(--text-dim)' : 'var(--amber)',
                  }}>
                    {t.rpo}
                  </td>
                  <td className="mono" style={{ fontSize: 10 }}>{t.last}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm">
                      {t.status === 'Running' ? 'Monitor' : 'Re-run'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}


/* ─────────────────────────────────────────────────────────────
   Reports page
──────────────────────────────────────────────────────────────*/
const REPORTS = [
  {
    id: 'RPT-2024-019', client: 'Zenith Bank PLC',  completed: '2024-01-15 11:58',
    findings: { c: 3, h: 12, m: 24, l: 47 }, frameworks: ['CIS', 'SOC2'], score: 68,
    files: [
      { name: 'Technical Report',   type: 'PDF',   size: '4.2 MB' },
      { name: 'Executive Summary',  type: 'PDF',   size: '1.1 MB' },
      { name: '90-Day Roadmap',     type: 'XLSX',  size: '0.8 MB' },
    ],
  },
  {
    id: 'RPT-2024-018', client: 'MTN Nigeria',       completed: '2024-01-13 14:22',
    findings: { c: 1, h: 7, m: 19, l: 31 }, frameworks: ['PCI-DSS'], score: 81,
    files: [
      { name: 'Technical Report',   type: 'PDF',   size: '3.1 MB' },
      { name: 'Executive Summary',  type: 'PDF',   size: '0.9 MB' },
    ],
  },
];

export function Reports() {
  const [open, setOpen] = useState('RPT-2024-019');

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          Reports
        </div>
        <div className="topbar-right">
          <button className="btn btn-primary btn-sm">Generate Audit Report</button>
        </div>
      </div>

      <div className="page">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {REPORTS.map(r => (
            <div className="panel" key={r.id}>
              <button
                style={{
                  width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                  padding: 0, textAlign: 'left',
                }}
                onClick={() => setOpen(open === r.id ? null : r.id)}
              >
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 16px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-pri)' }}>{r.client}</div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', marginTop: 2 }}>
                        {r.id} · {r.completed}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {r.frameworks.map(f => (
                        <span key={f} style={{
                          fontFamily: 'var(--mono)', fontSize: 9, padding: '2px 7px',
                          border: '1px solid var(--border)', color: 'var(--text-dim)', borderRadius: 2,
                        }}>{f}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: r.score < 75 ? 'var(--red)' : 'var(--amber)' }}>
                        {r.score}
                      </div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 8, color: 'var(--text-dim)' }}>RISK SCORE</div>
                    </div>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5" aria-hidden="true"
                      style={{ transform: open === r.id ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}>
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>
                </div>
              </button>

              {open === r.id && (
                <div style={{ borderTop: '1px solid var(--border)', padding: '14px 16px' }}>
                  {/* Findings summary */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                    {[
                      { lbl: 'CRITICAL', val: r.findings.c, color: 'var(--red)' },
                      { lbl: 'HIGH',     val: r.findings.h, color: 'var(--amber)' },
                      { lbl: 'MEDIUM',   val: r.findings.m, color: 'var(--blue)' },
                      { lbl: 'LOW',      val: r.findings.l, color: 'var(--text-dim)' },
                    ].map(s => (
                      <div key={s.lbl} style={{
                        background: 'var(--bg)', border: '1px solid var(--border)',
                        padding: '8px 14px', borderRadius: 2, minWidth: 80,
                      }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: s.color }}>
                          {s.val}
                        </div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
                          {s.lbl}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Download files */}
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.14em', marginBottom: 8 }}>
                    DOWNLOAD REPORTS
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {r.files.map(f => (
                      <button key={f.name} className="btn btn-ghost" style={{ gap: 8 }}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                          <path d="M12 5v14m-7-7l7 7 7-7" />
                        </svg>
                        <span style={{ color: 'var(--text-pri)' }}>{f.name}</span>
                        <span style={{
                          fontFamily: 'var(--mono)', fontSize: 9, padding: '1px 5px',
                          background: f.type === 'PDF' ? '#FF4D4D18' : '#22C55E18',
                          border: `1px solid ${f.type === 'PDF' ? '#FF4D4D44' : '#22C55E44'}`,
                          color: f.type === 'PDF' ? 'var(--red)' : 'var(--green)',
                          borderRadius: 2,
                        }}>
                          {f.type}
                        </span>
                        <span style={{ color: 'var(--text-dim)' }}>{f.size}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}


/* ─────────────────────────────────────────────────────────────
   Audit Logs page
──────────────────────────────────────────────────────────────*/
const LOGS = [
  { time: '2024-01-15 09:42:01', actor: 'n.opara',    action: 'Launched scan',           resource: 'SCN-2024-019 (Zenith Bank)' },
  { time: '2024-01-15 09:41:55', actor: 'n.opara',    action: 'Assumed IAM role',         resource: 'arn:aws:iam::847392015684:role/SIRARole' },
  { time: '2024-01-15 09:40:12', actor: 'a.eze',      action: 'Marked finding resolved',  resource: 'F-0033: CloudTrail gaps' },
  { time: '2024-01-15 09:38:44', actor: 'b.okonkwo',  action: 'Added comment',            resource: 'F-0039: SSH unrestricted' },
  { time: '2024-01-15 09:35:00', actor: 'n.opara',    action: 'Exported PDF report',      resource: 'RPT-2024-018 (MTN Nigeria)' },
  { time: '2024-01-15 09:20:33', actor: 'c.nwosu',    action: 'Updated compliance map',   resource: 'NDPR Art 2.1 to F-0041' },
  { time: '2024-01-15 08:55:12', actor: 'SYSTEM',     action: 'Prowler scan complete',    resource: 'SCN-2024-018 (MTN Nigeria)' },
  { time: '2024-01-14 17:03:44', actor: 'n.opara',    action: 'Invited user',             resource: 'm.ibrahim@ethnoscyber.com' },
  { time: '2024-01-14 16:50:00', actor: 'a.eze',      action: 'Assigned finding',         resource: 'F-0038 to a.eze' },
  { time: '2024-01-14 15:12:07', actor: 'SYSTEM',     action: 'Credentials rotated',      resource: 'AWS access key AKIA0019...' },
];

export function AuditLogs() {
  const [filter, setFilter] = useState('');

  const filtered = LOGS.filter(l =>
    !filter ||
    l.actor.includes(filter) ||
    l.action.toLowerCase().includes(filter.toLowerCase()) ||
    l.resource.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
          </svg>
          Audit Logs
        </div>
        <div className="topbar-right">
          <input
            className="input"
            style={{ width: 220, padding: '6px 10px', fontSize: 11 }}
            placeholder="Filter by actor, action, resource..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            aria-label="Filter audit logs"
          />
          <button className="btn btn-ghost btn-sm">Export CSV</button>
        </div>
      </div>

      <div className="page">
        <div className="panel">
          <div className="panel-hd">
            <span className="panel-title">Immutable Activity Log</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)' }}>
              {filtered.length} entries
            </span>
          </div>
          <div>
            {/* Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '180px 120px 1fr 1fr',
              gap: 0, padding: '8px 16px',
              borderBottom: '1px solid var(--border)',
              background: 'var(--surface-2)',
            }}>
              {['Timestamp', 'Actor', 'Action', 'Resource'].map(h => (
                <span key={h} style={{
                  fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600,
                  letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-dim)',
                }}>
                  {h}
                </span>
              ))}
            </div>
            {filtered.map((l, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '180px 120px 1fr 1fr',
                  gap: 0, padding: '9px 16px',
                  borderBottom: '1px solid var(--border-dim)',
                }}
              >
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)' }}>
                  {l.time}
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: l.actor === 'SYSTEM' ? 'var(--text-dim)' : '#60A5FA' }}>
                  {l.actor}
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-sec)' }}>
                  {l.action}
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--amber)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {l.resource}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}


/* ─────────────────────────────────────────────────────────────
   Settings page
──────────────────────────────────────────────────────────────*/
export function Settings() {
  const [notify, setNotify] = useState(true);
  const [slack,  setSlack]  = useState(false);

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37 1 .608 2.296.07 2.572-1.065z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
          </svg>
          Tool Settings
        </div>
        <div className="topbar-right">
          <button className="btn btn-primary btn-sm">Save Changes</button>
        </div>
      </div>

      <div className="page">
        <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* AWS Config */}
          <div className="panel">
            <div className="panel-hd">
              <span className="panel-title">AWS Configuration</span>
            </div>
            <div style={{ padding: '16px' }}>
              {[
                { label: 'Default Region',    value: 'af-south-1',           type: 'text'  },
                { label: 'External ID Prefix',value: 'ethnos-',               type: 'text'  },
                { label: 'Session Duration',  value: '3600',                  type: 'number'},
                { label: 'Max Concurrent Scans', value: '3',                  type: 'number'},
              ].map(f => (
                <div className="field" key={f.label} style={{ marginBottom: 12 }}>
                  <label className="label">{f.label}</label>
                  <input className="input" defaultValue={f.value} type={f.type} aria-label={f.label} />
                </div>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div className="panel">
            <div className="panel-hd">
              <span className="panel-title">Scan Tool Versions</span>
            </div>
            <div style={{ padding: '8px 0' }}>
              {[
                { tool: 'Prowler',     ver: 'v3.12.0', status: 'Up to date' },
                { tool: 'ScoutSuite',  ver: 'v5.13.0', status: 'Up to date' },
                { tool: 'CloudMapper', ver: 'v2.8.1',  status: 'Update available' },
              ].map(t => (
                <div key={t.tool} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 16px', borderBottom: '1px solid var(--border-dim)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`dot dot-${t.status === 'Up to date' ? 'green' : 'amber'}`} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-pri)' }}>{t.tool}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-dim)' }}>{t.ver}</span>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: t.status === 'Up to date' ? 'var(--green)' : 'var(--amber)' }}>
                      {t.status}
                    </span>
                    {t.status !== 'Up to date' && (
                      <button className="btn btn-ghost btn-sm">Update</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="panel">
            <div className="panel-hd">
              <span className="panel-title">Notifications</span>
            </div>
            <div style={{ padding: 16 }}>
              {[
                { label: 'Email on scan complete', state: notify, set: setNotify },
                { label: 'Slack webhook alerts',   state: slack,  set: setSlack  },
              ].map(n => (
                <div key={n.label} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  marginBottom: 12,
                }}>
                  <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>{n.label}</span>
                  <button
                    onClick={() => n.set(!n.state)}
                    style={{
                      width: 40, height: 22, borderRadius: 11,
                      background: n.state ? 'var(--maroon)' : 'var(--border)',
                      border: 'none', cursor: 'pointer', position: 'relative',
                      transition: 'background 0.2s',
                    }}
                    aria-pressed={n.state}
                    aria-label={n.label}
                  >
                    <span style={{
                      position: 'absolute', top: 3,
                      left: n.state ? 21 : 3,
                      width: 16, height: 16, borderRadius: '50%',
                      background: 'var(--text-pri)',
                      transition: 'left 0.2s',
                    }} />
                  </button>
                </div>
              ))}
              {slack && (
                <div className="field">
                  <label className="label">Slack Webhook URL</label>
                  <input className="input" placeholder="https://hooks.slack.com/services/..." aria-label="Slack webhook URL" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DRTesting;
