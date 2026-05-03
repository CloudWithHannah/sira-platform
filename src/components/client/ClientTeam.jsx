import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const AVATAR_COLORS = ['#6B1515', '#1A4A5D', '#1A5D2A', '#4A3D1A', '#2A1A5D', '#1A3D4A'];

const PERMISSION_GROUPS = [
  { group: 'Admins',       perms: ['Read', 'Write', 'Assign', 'Delete', 'Export'] },
  { group: 'Engineers',    perms: ['Read', 'Write', 'Assign'] },
  { group: 'Client view',  perms: ['Read'], note: 'Reports and executive summary only' },
];

export default function ClientTeam({ client }) {
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeam();
  }, [client.id]);

  const fetchTeam = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('client_engineers')
      .select('*, engineers(*)')
      .eq('client_id', client.id);
    setEngineers(data || []);
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';

  const initials = (name) =>
    name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '??';

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">Team</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-primary btn-sm">Invite engineer</button>
        </div>
      </div>

      <div className="page">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span className="section-title">Assigned engineers</span>
        </div>

        {loading ? (
          <div style={{ color: 'var(--text-3)', fontSize: '12px', marginBottom: '16px' }}>Loading…</div>
        ) : engineers.length === 0 ? (
          <div className="panel" style={{ marginBottom: '16px' }}>
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
                </svg>
              </div>
              <div className="empty-title">No engineers assigned</div>
              <div className="empty-desc">Invite engineers to collaborate on this engagement.</div>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            {engineers.map((ce, i) => {
              const eng = ce.engineers || ce;
              const name = eng.full_name || eng.name || 'Unknown';
              return (
                <div key={ce.id} className="panel" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px', height: '32px', borderRadius: 'var(--r-sm)',
                      background: AVATAR_COLORS[i % AVATAR_COLORS.length],
                      fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: 600, color: '#F0EDE8',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {initials(name)}
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-1)' }}>{name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>
                      {eng.role || ce.role || 'Engineer'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '14px', fontWeight: 600, color: 'var(--text-1)' }}>
                        {ce.findings_assigned || 0}
                      </div>
                      <div style={{ fontSize: '9px', color: 'var(--text-3)' }}>Assigned</div>
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '14px', fontWeight: 600, color: 'var(--green)' }}>
                        {ce.findings_resolved || 0}
                      </div>
                      <div style={{ fontSize: '9px', color: 'var(--text-3)' }}>Resolved</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span className="section-title">Access control</span>
        </div>
        <div className="panel">
          <table className="sira-table">
            <thead>
              <tr>
                <th>Group</th>
                <th>Permissions</th>
              </tr>
            </thead>
            <tbody>
              {PERMISSION_GROUPS.map(({ group, perms, note }) => (
                <tr key={group}>
                  <td className="pri">{group}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      {perms.map(p => (
                        <span
                          key={p}
                          style={{
                            fontFamily: 'var(--mono)', fontSize: '8px', fontWeight: 600,
                            padding: '2px 6px', borderRadius: 'var(--r-sm)',
                            background: 'var(--surface-2)', color: 'var(--text-2)',
                            border: '1px solid var(--border)', margin: '1px',
                          }}
                        >
                          {p}
                        </span>
                      ))}
                      {note && (
                        <span style={{ fontSize: '10px', color: 'var(--text-3)', marginLeft: '4px' }}>
                          {note}
                        </span>
                      )}
                    </div>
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
