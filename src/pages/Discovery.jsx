import React, { useState } from 'react';

/* ── TOPOLOGY MAP ─────────────────────────────────────────────── */
/* SVG-based network map: Internet -> ALB -> EC2 -> RDS / S3     */

function TopologyMap() {
  const [hovered, setHovered] = useState(null);

  const nodes = [
    { id: 'internet', x: 60,  y: 130, label: 'Internet',   type: 'external', icon: 'M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 0v20M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20' },
    { id: 'alb',      x: 210, y: 130, label: 'ALB',         type: 'ok',       icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' },
    { id: 'ec2-1',   x: 360, y: 60,  label: 'EC2 web-01',  type: 'warn',     icon: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' },
    { id: 'ec2-2',   x: 360, y: 200, label: 'EC2 api-01',  type: 'ok',       icon: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' },
    { id: 's3',      x: 510, y: 60,  label: 'S3 PUBLIC',   type: 'critical', icon: 'M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7M4 7c0-2 1-3 3-3h10c2 0 3 1 3 3M4 7h16' },
    { id: 'rds',     x: 510, y: 200, label: 'RDS prod',    type: 'ok',       icon: 'M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z' },
    { id: 'lambda',  x: 510, y: 130, label: 'Lambda fn',   type: 'critical', icon: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' },
  ];

  const edges = [
    { from: 'internet', to: 'alb',    public: true  },
    { from: 'alb',      to: 'ec2-1',  public: false },
    { from: 'alb',      to: 'ec2-2',  public: false },
    { from: 'ec2-1',    to: 's3',     public: true  },
    { from: 'ec2-2',    to: 'rds',    public: false },
    { from: 'ec2-2',    to: 'lambda', public: false },
  ];

  const getNode = id => nodes.find(n => n.id === id);
  const colors = {
    external:  { border: '#3B82F6', fill: '#3B82F611', text: '#60A5FA' },
    ok:        { border: '#22C55E', fill: '#22C55E11', text: '#4ADE80' },
    warn:      { border: '#FFC107', fill: '#FFC10711', text: '#FFC107' },
    critical:  { border: '#FF4D4D', fill: '#FF4D4D18', text: '#FF4D4D' },
  };

  return (
    <div style={{ background: '#080808', border: '1px solid var(--border)', borderRadius: 3, overflow: 'hidden' }}>
      <div className="panel-hd">
        <span className="panel-title">Attack Surface Topology</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {[['critical', 'Critical path'], ['warn', 'Misconfigured'], ['ok', 'Hardened']].map(([t, lbl]) => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: colors[t].border, display: 'inline-block' }} />
              {lbl}
            </span>
          ))}
        </div>
      </div>

      <svg
        width="100%"
        viewBox="0 0 620 280"
        style={{ display: 'block', padding: '12px 0' }}
        aria-label="AWS infrastructure topology map"
        role="img"
      >
        {/* Grid lines */}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={280}
            stroke="#1A1A1A" strokeWidth="1" strokeDasharray="4,6" />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 70} x2={620} y2={i * 70}
            stroke="#1A1A1A" strokeWidth="1" strokeDasharray="4,6" />
        ))}

        {/* Edges */}
        {edges.map(e => {
          const f = getNode(e.from);
          const t = getNode(e.to);
          const isCritical = e.public && (getNode(e.to).type === 'critical');
          return (
            <line
              key={`${e.from}-${e.to}`}
              x1={f.x + 30} y1={f.y + 20}
              x2={t.x} y2={t.y + 20}
              stroke={isCritical ? '#FF4D4D' : e.public ? '#FFC10766' : '#2E2E2E'}
              strokeWidth={isCritical ? 1.5 : 1}
              strokeDasharray={e.public ? '0' : '4,4'}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map(n => {
          const c = colors[n.type];
          const isH = hovered === n.id;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              onMouseEnter={() => setHovered(n.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'pointer' }}
              tabIndex={0}
              aria-label={`${n.label}: ${n.type}`}
            >
              <rect
                width={60} height={40}
                rx={2}
                fill={isH ? c.fill.replace('11', '22') : c.fill}
                stroke={c.border}
                strokeWidth={isH ? 1.5 : 1}
              />
              <svg x={6} y={6} width={14} height={14} viewBox="0 0 24 24"
                fill="none" stroke={c.text} strokeWidth={1.4}
                strokeLinecap="round" strokeLinejoin="round">
                <path d={n.icon} />
              </svg>
              <text
                x={30} y={34}
                textAnchor="middle"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={7}
                fill={c.text}
              >
                {n.label}
              </text>
              {/* critical badge */}
              {n.type === 'critical' && (
                <circle cx={56} cy={4} r={4} fill="#FF4D4D" />
              )}
            </g>
          );
        })}
      </svg>

      {/* Public path callout */}
      <div style={{
        margin: '0 14px 12px',
        background: '#FF4D4D08',
        border: '1px solid #FF4D4D33',
        borderLeft: '2px solid var(--red)',
        padding: '8px 12px',
        borderRadius: 2,
      }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--red)' }}>
          PUBLIC PATH DETECTED:
        </span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-sec)', marginLeft: 8 }}>
          Internet to ALB to ec2/web-01 to s3://client-uploads-prod (no encryption, public ACL)
        </span>
      </div>
    </div>
  );
}

/* ── ACTIVE SCANS ─────────────────────────────────────────────── */
const ACTIVE_SCANS = [
  {
    id: 'SCN-2024-019',
    client: 'Zenith Bank PLC',
    regions: ['eu-west-1', 'us-east-1'],
    tools: ['ScoutSuite', 'Prowler'],
    status: 'Running',
    pct: 68,
    started: '09:42 UTC',
  },
  {
    id: 'SCN-2024-018',
    client: 'MTN Nigeria',
    regions: ['af-south-1'],
    tools: ['Prowler', 'CloudMapper'],
    status: 'Complete',
    pct: 100,
    started: '07:15 UTC',
  },
  {
    id: 'SCN-2024-017',
    client: 'NLNG',
    regions: ['eu-west-1'],
    tools: ['ScoutSuite'],
    status: 'Queued',
    pct: 0,
    started: 'Pending',
  },
];

export default function Discovery() {
  const [region, setRegion]     = useState('af-south-1');
  const [framework, setFramework] = useState('CIS');

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2m5-9h4m-2-2v4" />
          </svg>
          Discovery: Automated Scans
        </div>
        <div className="topbar-right">
          <select
            className="input"
            style={{ width: 'auto', padding: '5px 10px', fontSize: 11, fontFamily: 'var(--mono)' }}
            value={region}
            onChange={e => setRegion(e.target.value)}
            aria-label="AWS Region"
          >
            {['af-south-1', 'eu-west-1', 'us-east-1', 'ap-southeast-1'].map(r => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <select
            className="input"
            style={{ width: 'auto', padding: '5px 10px', fontSize: 11, fontFamily: 'var(--mono)' }}
            value={framework}
            onChange={e => setFramework(e.target.value)}
            aria-label="Compliance framework"
          >
            {['CIS', 'SOC2', 'PCI-DSS', 'NIST', 'NDPR'].map(f => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <button className="btn btn-primary btn-sm">Launch Scan</button>
        </div>
      </div>

      <div className="page">
        {/* Topology */}
        <div style={{ marginBottom: 16 }}>
          <div className="section-hd">
            <span className="section-title">Attack Surface Topology</span>
          </div>
          <TopologyMap />
        </div>

        {/* Active scans */}
        <div>
          <div className="section-hd">
            <span className="section-title">Active Scans</span>
            <button className="btn btn-ghost btn-sm">View History</button>
          </div>
          <div className="panel">
            <table className="sira-table">
              <thead>
                <tr>
                  <th>Scan ID</th>
                  <th>Client</th>
                  <th>Regions</th>
                  <th>Tools</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Started</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {ACTIVE_SCANS.map(s => (
                  <tr key={s.id}>
                    <td className="mono" style={{ color: 'var(--text-dim)' }}>{s.id}</td>
                    <td className="pri">{s.client}</td>
                    <td className="mono" style={{ fontSize: 10 }}>{s.regions.join(', ')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {s.tools.map(t => (
                          <span key={t} style={{
                            fontFamily: 'var(--mono)', fontSize: 9, padding: '2px 6px',
                            border: '1px solid var(--border)', color: 'var(--text-dim)', borderRadius: 2,
                          }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span className={`dot dot-${s.pct === 100 ? 'green' : s.pct > 0 ? 'amber' : 'dim'}`} />
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-sec)' }}>
                          {s.status}
                        </span>
                      </span>
                    </td>
                    <td style={{ minWidth: 80 }}>
                      <div style={{ height: 2, background: 'var(--border)', borderRadius: 1 }}>
                        <div style={{
                          height: '100%', width: `${s.pct}%`, borderRadius: 1,
                          background: s.pct === 100 ? 'var(--green)' : 'var(--maroon)',
                          transition: 'width 0.4s',
                        }} />
                      </div>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', marginTop: 2, display: 'block' }}>
                        {s.pct}%
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 10 }}>{s.started}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm">
                        {s.status === 'Complete' ? 'Report' : s.status === 'Running' ? 'Monitor' : 'Cancel'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
