import React, { useState } from 'react';
import ThemeToggleAnimated from '../components/ThemeToggleAnimated';
import InviteEngineerModal from '../components/InviteEngineerModal';


const ENGINEERS = [
  { id: 'eze',     initials: 'AE', name: 'A. Eze',     role: 'Cloud Security Engineer', color: '#5D1212', assigned: 4, resolved: 2 },
  { id: 'okonkwo', initials: 'BO', name: 'B. Okonkwo', role: 'Penetration Tester',       color: '#1A4A5D', assigned: 3, resolved: 1 },
  { id: 'nwosu',   initials: 'CN', name: 'C. Nwosu',   role: 'Compliance Analyst',       color: '#1A5D2A', assigned: 2, resolved: 2 },
  { id: 'ibrahim', initials: 'MI', name: 'M. Ibrahim',  role: 'Cloud Engineer',           color: '#4A3D1A', assigned: 1, resolved: 0 },
];

const FINDINGS = [
  { id: 'F-0041', sev: 'CRITICAL', title: 'S3 encryption disabled',            assigned: 'eze',     conflict: false, tool: 'ScoutSuite' },
  { id: 'F-0040', sev: 'CRITICAL', title: 'S3 bucket publicly accessible',     assigned: null,      conflict: false, tool: 'Prowler'    },
  { id: 'F-0039', sev: 'HIGH',     title: '0.0.0.0/0 SSH rule on sg-0a1b2c3d', assigned: 'okonkwo', conflict: true,  tool: 'ScoutSuite' },
  { id: 'F-0038', sev: 'HIGH',     title: 'RDS snapshot public',               assigned: 'eze',     conflict: false, tool: 'Prowler'    },
  { id: 'F-0037', sev: 'HIGH',     title: '3 IAM users without MFA',           assigned: 'nwosu',   conflict: false, tool: 'Prowler'    },
  { id: 'F-0036', sev: 'MEDIUM',   title: 'Lambda env SECRET_KEY exposed',     assigned: null,      conflict: false, tool: 'ScoutSuite' },
  { id: 'F-0035', sev: 'MEDIUM',   title: '14 GuardDuty findings unresolved',  assigned: 'nwosu',   conflict: false, tool: 'AWS'        },
  { id: 'F-0034', sev: 'LOW',      title: 'CloudTrail not in all regions',     assigned: 'ibrahim', conflict: false, tool: 'Prowler'    },
];

const GROUPS = [
  { name: 'Admins',           members: 1, perms: ['Read', 'Write', 'Assign', 'Delete', 'Export'] },
  { name: 'Engineers',        members: 3, perms: ['Read', 'Write', 'Assign'] },
  { name: 'Clients (RO)',     members: 2, perms: ['Read'] },
];

export default function Admin() {
  const [findings, setFindings] = useState(FINDINGS);
  const [activeTab, setActiveTab] = useState('workspace');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const assign = (findingId, engineerId) => {
    setFindings(prev =>
      prev.map(f => f.id === findingId ? { ...f, assigned: engineerId } : f)
    );
  };

  const getEng = id => ENGINEERS.find(e => e.id === id);

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm6 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm4 10v-2a3 3 0 0 0-3-3" />
          </svg>
          Admin: User and Group Permissions
        </div>
        <div className="topbar-right">
          {[
            { id: 'workspace', label: 'Team Workspace' },
            { id: 'groups',    label: 'Groups and Permissions' },
          ].map(t => (
            <button
              key={t.id}
              className={`btn btn-sm ${activeTab === t.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
          <div className="topbar-right">
  <button 
    className="btn btn-primary btn-sm"
    onClick={() => setShowInviteModal(true)}
  >
    Invite Engineer
  </button>
  <ThemeToggleAnimated />
</div>
        </div>
      </div>

      <div className="page">
        {activeTab === 'workspace' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16 }}>

            {/* Finding assignment table */}
            <div>
              <div className="section-hd">
                <span className="section-title">Assign Findings</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)' }}>
                  {findings.filter(f => f.conflict).length} conflict(s) detected
                </span>
              </div>
              <div className="panel">
                <table className="sira-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Severity</th>
                      <th>Finding</th>
                      <th>Tool</th>
                      <th>Assigned To</th>
                    </tr>
                  </thead>
                  <tbody>
                    {findings.map(f => (
                      <tr key={f.id}>
                        <td className="mono" style={{ color: 'var(--text-dim)' }}>{f.id}</td>
                        <td><span className={`sev sev-${f.sev}`}>{f.sev}</span></td>
                        <td className="pri">
                          {f.title}
                          {f.conflict && (
                            <span className="badge badge-conflict" style={{ marginLeft: 7 }}>
                              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                              </svg>
                              CONFLICT
                            </span>
                          )}
                        </td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)' }}>
                          {f.tool}
                        </td>
                        <td>
                          <select
                            className="input"
                            style={{ padding: '4px 8px', fontSize: 11, fontFamily: 'var(--mono)', width: 'auto' }}
                            value={f.assigned ?? ''}
                            onChange={e => assign(f.id, e.target.value || null)}
                            aria-label={`Assign ${f.id}`}
                          >
                            <option value="">Unassigned</option>
                            {ENGINEERS.map(eng => (
                              <option key={eng.id} value={eng.id}>{eng.name}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Conflict callout */}
              {findings.some(f => f.conflict) && (
                <div style={{
                  marginTop: 12,
                  background: '#FFC10708',
                  border: '1px solid #FFC10733',
                  borderLeft: '2px solid var(--amber)',
                  padding: '10px 14px',
                  borderRadius: 2,
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--amber)', display: 'block', marginBottom: 3 }}>
                    CONFLICT DETECTED
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-sec)' }}>
                    F-0039: Two engineers (B. Okonkwo and A. Eze) have both reviewed the same ScoutSuite finding.
                    An admin must designate the primary reviewer.
                  </span>
                </div>
              )}
            </div>

            {/* Engineer cards */}
            <div>
              <div className="section-hd">
                <span className="section-title">Engineers</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ENGINEERS.map(eng => {
                  const myFindings = findings.filter(f => f.assigned === eng.id);
                  return (
                    <div
                      key={eng.id}
                      className="panel"
                      style={{ padding: 14 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{
                          width: 34, height: 34,
                          background: eng.color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700,
                          color: 'var(--text-pri)', borderRadius: 2, flexShrink: 0,
                        }}>
                          {eng.initials}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-pri)' }}>{eng.name}</div>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-dim)', marginTop: 1 }}>
                            {eng.role}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '7px 10px', borderRadius: 2 }}>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: 'var(--text-pri)' }}>
                            {myFindings.length}
                          </div>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
                            ASSIGNED
                          </div>
                        </div>
                        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '7px 10px', borderRadius: 2 }}>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>
                            {eng.resolved}
                          </div>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
                            RESOLVED
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Groups and permissions */
          <div>
            <div className="section-hd">
              <span className="section-title">Groups and Access Control</span>
              <button className="btn btn-ghost btn-sm">Create Group</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {GROUPS.map(g => (
                <div className="panel" key={g.name} style={{ padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-pri)' }}>{g.name}</div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>
                        {g.members} member{g.members !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <button className="btn btn-ghost btn-sm">Edit</button>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {['Read', 'Write', 'Assign', 'Delete', 'Export'].map(perm => {
                      const has = g.perms.includes(perm);
                      return (
                        <span key={perm} style={{
                          fontFamily: 'var(--mono)', fontSize: 9, padding: '3px 9px',
                          borderRadius: 2,
                          background: has ? '#22C55E18' : 'transparent',
                          border: `1px solid ${has ? '#22C55E44' : 'var(--border)'}`,
                          color: has ? 'var(--green)' : 'var(--text-dim)',
                        }}>
                          {has ? '+' : '-'} {perm}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <InviteEngineerModal 
  isOpen={showInviteModal} 
  onClose={() => setShowInviteModal(false)} 
/>
    </>
  );
}
