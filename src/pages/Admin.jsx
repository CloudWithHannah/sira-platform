import React, { useState } from 'react';
import HubShell from '../components/Hubshell';
import InviteEngineerModal from '../components/InviteEngineerModal';
import OnboardClientModal from '../components/OnboardClientModal';

const ENGINEERS = [
  { id: 'eze',     initials: 'AE', name: 'A. Eze',     role: 'Cloud Security Engineer', color: '#6B1515', assigned: 4, resolved: 2 },
  { id: 'okonkwo', initials: 'BO', name: 'B. Okonkwo', role: 'Penetration Tester',       color: '#1A4A5D', assigned: 3, resolved: 1 },
  { id: 'nwosu',   initials: 'CN', name: 'C. Nwosu',   role: 'Compliance Analyst',       color: '#1A5D2A', assigned: 2, resolved: 2 },
  { id: 'ibrahim', initials: 'MI', name: 'M. Ibrahim',  role: 'Cloud Engineer',           color: '#4A3D1A', assigned: 1, resolved: 0 },
];

const GROUPS = [
  { name: 'Admins',       members: 1, perms: ['Read', 'Write', 'Assign', 'Delete', 'Export'] },
  { name: 'Engineers',    members: 3, perms: ['Read', 'Write', 'Assign'] },
  { name: 'Clients (RO)', members: 2, perms: ['Read'] },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState('team');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showOnboardModal, setShowOnboardModal] = useState(false);

  return (
    <HubShell>
      {/* Page header */}
      <div style={{ padding: '20px 28px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 300, color: 'var(--text-1)', letterSpacing: '-0.02em', marginBottom: '2px' }}>
              Admin
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', letterSpacing: '0.06em' }}>
              TEAM & ACCESS CONTROL
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {activeTab === 'team' && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowInviteModal(true)}>
                Add team member
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => setShowOnboardModal(true)}>
              Onboard client
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="filter-tabs" style={{ marginBottom: '20px' }}>
          {[
            { id: 'team',   label: 'Team' },
            { id: 'access', label: 'Access Control' },
          ].map(tab => (
            <button
              key={tab.id}
              className={`filter-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable content */}
      <div style={{ padding: '0 28px 28px', overflowY: 'auto', flex: 1 }}>

        {/* ── TEAM TAB ── */}
        {activeTab === 'team' && (
          <div>
            <div className="sec-hd">
              <span className="sec-title">Engineers</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)' }}>
                {ENGINEERS.length} active
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {ENGINEERS.map(eng => (
                <div key={eng.id} className="panel" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: 'var(--r-sm)',
                      background: eng.color, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontFamily: 'var(--mono)',
                      fontSize: '11px', fontWeight: 600, color: '#F0EDE8', flexShrink: 0,
                    }}>
                      {eng.initials}
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)' }}>{eng.name}</div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>{eng.role}</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    {[
                      { val: eng.assigned, lbl: 'Assigned', color: 'var(--text-1)' },
                      { val: eng.resolved, lbl: 'Resolved', color: 'var(--green)' },
                    ].map(stat => (
                      <div key={stat.lbl} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '8px 10px' }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '18px', fontWeight: 600, color: stat.color, lineHeight: 1 }}>{stat.val}</div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '8px', color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '4px' }}>{stat.lbl}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ACCESS CONTROL TAB ── */}
        {activeTab === 'access' && (
          <div>
            <div className="sec-hd">
              <span className="sec-title">Groups and access control</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {GROUPS.map(g => (
                <div key={g.name} className="panel" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-1)' }}>{g.name}</div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', marginTop: '2px' }}>
                        {g.members} member{g.members !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <button className="btn btn-ghost btn-sm">Edit</button>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {['Read', 'Write', 'Assign', 'Delete', 'Export'].map(perm => {
                      const has = g.perms.includes(perm);
                      return (
                        <span key={perm} className="perm-pill" style={{
                          background: has ? 'var(--green-bg)' : 'transparent',
                          border: `1px solid ${has ? 'var(--green-border)' : 'var(--border)'}`,
                          color: has ? 'var(--green)' : 'var(--text-3)',
                        }}>
                          {has ? '+' : '–'} {perm}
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

      <InviteEngineerModal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} />
      <OnboardClientModal isOpen={showOnboardModal} onClose={() => setShowOnboardModal(false)} />
    </HubShell>
  );
}