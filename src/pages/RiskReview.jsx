import React, { useState } from 'react';

/* ── COMPLIANCE MAPPING ───────────────────────────────────────── */
const FINDINGS = [
  {
    id: 'F-0041',
    sev: 'CRITICAL',
    title: 'S3 bucket encryption disabled',
    resource: 'audit-archive-2024',
    detail: 'Server-side encryption (SSE) is not configured on this bucket.',
    refs: ['NDPR Art 2.1', 'ISO 27001: A.10.1', 'CIS 2.1.1'],
  },
  {
    id: 'F-0040',
    sev: 'CRITICAL',
    title: 'S3 bucket publicly accessible',
    resource: 'client-uploads-prod',
    detail: 'Block Public Access is disabled. Bucket ACL allows public read.',
    refs: ['NDPR Art 2.2', 'CIS 2.1.5', 'PCI 1.3.2'],
  },
  {
    id: 'F-0039',
    sev: 'HIGH',
    title: 'Security group allows 0.0.0.0/0 on SSH',
    resource: 'sg-0a1b2c3d4e5f',
    detail: 'Inbound rule permits unrestricted SSH access from any IP.',
    refs: ['CIS 5.2', 'NIST AC-4', 'ISO 27001: A.13.1'],
  },
];

const NDPR_CONTROLS = [
  {
    ref: 'NDPR Art 2.1',
    title: 'Data Protection by Design',
    desc: 'Controllers must implement appropriate technical measures to ensure data protection.',
    linked: 'F-0041',
  },
  {
    ref: 'NDPR Art 2.2',
    title: 'Breach Notification',
    desc: 'Data breach must be reported to NITDA within 72 hours.',
    linked: 'F-0040',
  },
  {
    ref: 'NDPR Art 3.1',
    title: 'Consent Management',
    desc: 'Explicit consent required before processing personal data.',
    linked: null,
  },
  {
    ref: 'NDPR Art 4.1',
    title: 'Data Transfer Controls',
    desc: 'Cross-border data transfers require adequate protection.',
    linked: null,
  },
];

/* ── KANBAN ───────────────────────────────────────────────────── */
const INITIAL_CARDS = {
  critical: [
    { id: 'k1', title: 'Encrypt S3 bucket: audit-archive-2024',    sev: 'CRITICAL', owner: 'A. Eze' },
    { id: 'k2', title: 'Disable public ACL: client-uploads-prod',   sev: 'CRITICAL', owner: null },
    { id: 'k3', title: 'Rotate Lambda SECRET_KEY env variable',     sev: 'CRITICAL', owner: 'B. Okonkwo' },
  ],
  medium: [
    { id: 'k4', title: 'Restrict SSH SG to office IP range',        sev: 'HIGH',     owner: null },
    { id: 'k5', title: 'Enable MFA for 3 IAM users',               sev: 'HIGH',     owner: 'C. Nwosu' },
  ],
  long: [
    { id: 'k6', title: 'Resolve 14 GuardDuty findings',            sev: 'MEDIUM',   owner: null },
    { id: 'k7', title: 'Enable VPC flow logs: prod-vpc',            sev: 'MEDIUM',   owner: 'A. Eze' },
    { id: 'k8', title: 'Implement SCPs for OU boundaries',          sev: 'LOW',      owner: null },
  ],
};

const KB_COLS = [
  { id: 'critical', label: '0-30 Days',  sub: 'Critical',         stripe: '#FF4D4D' },
  { id: 'medium',   label: '31-60 Days', sub: '',                  stripe: '#FFC107' },
  { id: 'long',     label: '61-90 Days', sub: '',                  stripe: '#3B82F6' },
];

function KanbanBoard() {
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [dragging, setDragging] = useState(null);

  const onDragStart = (e, cardId, fromCol) => {
    setDragging({ cardId, fromCol });
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = (e, toCol) => {
    e.preventDefault();
    if (!dragging || dragging.fromCol === toCol) return;
    const { cardId, fromCol } = dragging;
    const card = cards[fromCol].find(c => c.id === cardId);
    setCards(prev => ({
      ...prev,
      [fromCol]: prev[fromCol].filter(c => c.id !== cardId),
      [toCol]:   [...prev[toCol], card],
    }));
    setDragging(null);
  };

  return (
    <div className="kanban">
      {KB_COLS.map(col => (
        <div
          key={col.id}
          className="kb-col"
          onDragOver={e => e.preventDefault()}
          onDrop={e => onDrop(e, col.id)}
        >
          <div className="kb-col-stripe" style={{ background: col.stripe }} />
          <div className="kb-hd">
            <div>
              <div className="kb-title">{col.label}</div>
              {col.sub && (
                <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: col.stripe, marginTop: 2 }}>
                  {col.sub}
                </div>
              )}
            </div>
            <span className="kb-count">{cards[col.id].length}</span>
          </div>
          <div className="kb-body">
            {cards[col.id].map(card => (
              <div
                key={card.id}
                className="kb-card"
                draggable
                onDragStart={e => onDragStart(e, card.id, col.id)}
              >
                <div className="kb-card-title">{card.title}</div>
                <div className="kb-card-meta">
                  <span className={`sev sev-${card.sev}`}>{card.sev}</span>
                  <span style={{ color: card.owner ? 'var(--text-sec)' : 'var(--text-dim)' }}>
                    {card.owner ?? 'Unassigned'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── PAGE ─────────────────────────────────────────────────────── */
export default function RiskReview() {
  const [activeTab, setActiveTab] = useState('compliance');
  const [selected, setSelected]   = useState('F-0041');

  const selFinding = FINDINGS.find(f => f.id === selected);

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          </svg>
          Risk Review: Manual Validation
        </div>
        <div className="topbar-right">
          {['compliance', 'roadmap'].map(t => (
            <button
              key={t}
              className={`btn btn-sm ${activeTab === t ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab(t)}
            >
              {t === 'compliance' ? 'Compliance Mapping' : 'Remediation Roadmap'}
            </button>
          ))}
        </div>
      </div>

      <div className="page">
        {activeTab === 'compliance' ? (
          <>
            {/* Finding selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              {FINDINGS.map(f => (
                <button
                  key={f.id}
                  className={`btn btn-sm ${selected === f.id ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setSelected(f.id)}
                >
                  <span className={`sev sev-${f.sev}`}>{f.sev}</span>
                  {f.id}: {f.title.slice(0, 32)}...
                </button>
              ))}
            </div>

            {/* Compliance split view */}
            <div className="compliance-split">
              {/* Left: finding detail */}
              <div className="comp-col">
                <div className="comp-hd">ScoutSuite Finding</div>
                {selFinding && (
                  <>
                    <div className="comp-item" style={{ flexDirection: 'column', gap: 8, padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`sev sev-${selFinding.sev}`}>{selFinding.sev}</span>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)' }}>
                          {selFinding.id}
                        </span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-pri)' }}>
                        {selFinding.title}
                      </div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--blue)' }}>
                        {selFinding.resource}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)', lineHeight: 1.6 }}>
                        {selFinding.detail}
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.12em', marginBottom: 6 }}>
                          MAPPED CONTROLS
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {selFinding.refs.map(r => (
                            <span key={r} style={{
                              fontFamily: 'var(--mono)', fontSize: 9, padding: '3px 8px',
                              background: '#5D121218', border: '1px solid #5D121244',
                              color: '#F0B0B0', borderRadius: 2,
                            }}>
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Right: NDPR controls */}
              <div className="comp-col">
                <div className="comp-hd">NDPR / ISO 27001 Controls</div>
                {NDPR_CONTROLS.map(ctrl => {
                  const isLinked = ctrl.linked === selected;
                  return (
                    <div key={ctrl.ref} className={`comp-item${isLinked ? ' linked' : ''}`}>
                      <div style={{ paddingTop: 3, flexShrink: 0 }}>
                        <span className={`dot dot-${isLinked ? 'red' : 'dim'}`} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                          <span style={{
                            fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600,
                            color: isLinked ? 'var(--red)' : 'var(--text-dim)',
                            letterSpacing: '0.08em',
                          }}>
                            {ctrl.ref}
                          </span>
                          {isLinked && (
                            <span style={{
                              fontFamily: 'var(--mono)', fontSize: 8, padding: '1px 5px',
                              background: '#FF4D4D18', border: '1px solid #FF4D4D44',
                              color: 'var(--red)', borderRadius: 2,
                            }}>
                              VIOLATED
                            </span>
                          )}
                        </div>
                        <div className="comp-text">{ctrl.title}</div>
                        <div className="comp-sub">{ctrl.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* Kanban */
          <>
            <div className="section-hd" style={{ marginBottom: 14 }}>
              <span className="section-title">Remediation Roadmap</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)' }}>
                Drag cards between columns to reprioritize
              </span>
            </div>
            <KanbanBoard />
          </>
        )}
      </div>
    </>
  );
}
