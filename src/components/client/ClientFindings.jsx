import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const SEV_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

export default function ClientFindings({ client }) {
  const [findings, setFindings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFindings();
  }, [client.id]);

  const fetchFindings = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('findings')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      const sorted = [...data].sort(
        (a, b) => (SEV_ORDER[a.severity] ?? 4) - (SEV_ORDER[b.severity] ?? 4)
      );
      setFindings(sorted);
      setSelected(sorted[0]);
    }
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">Findings</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm">Export</button>
          <button className="btn btn-primary btn-sm">Assign selected</button>
        </div>
      </div>

      <div className="page">
        {loading ? (
          <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '24px' }}>
            Loading findings…
          </div>
        ) : findings.length === 0 ? (
          <div className="panel">
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
                </svg>
              </div>
              <div className="empty-title">No findings yet</div>
              <div className="empty-desc">Run a scan to discover security issues in this environment.</div>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {/* Left: findings table */}
            <div className="panel">
              <div className="panel-head">
                <span className="panel-head-title">All findings — latest scan</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)' }}>
                  {findings.length} total
                </span>
              </div>
              <table className="sira-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Sev</th>
                    <th>Finding</th>
                    <th>Tool</th>
                    <th>Assigned</th>
                  </tr>
                </thead>
                <tbody>
                  {findings.map(f => (
                    <tr
                      key={f.id}
                      className={`finding-row${selected?.id === f.id ? ' selected' : ''}`}
                      onClick={() => setSelected(f)}
                    >
                      <td className="code" style={{ color: 'var(--text-3)' }}>{f.finding_id || `F-${String(f.id).slice(-4)}`}</td>
                      <td><span className={`sev sev-${f.severity}`}>{f.severity}</span></td>
                      <td className="pri" style={{ fontSize: '12px' }}>{f.title}</td>
                      <td className="code" style={{ fontSize: '9px' }}>{f.tool || '—'}</td>
                      <td style={{ fontSize: '11px', color: f.assigned_to ? 'var(--text-2)' : 'var(--text-3)' }}>
                        {f.assigned_to || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Right: detail panel */}
            {selected && (
              <div className="panel">
                <div className="panel-head">
                  <span className="panel-head-title">
                    {selected.finding_id || `F-${String(selected.id).slice(-4)}`} detail
                  </span>
                  <span className={`sev sev-${selected.severity}`}>{selected.severity}</span>
                </div>
                <div style={{ padding: '16px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '6px' }}>
                    {selected.title}
                  </div>

                  {selected.resource && (
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--blue)', marginBottom: '12px' }}>
                      {selected.resource}
                    </div>
                  )}

                  {selected.description && (
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '14px' }}>
                      {selected.description}
                    </div>
                  )}

                  {selected.framework_refs && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '8px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '6px' }}>
                        Framework refs
                      </div>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        {(Array.isArray(selected.framework_refs) ? selected.framework_refs : selected.framework_refs.split(',')).map(ref => (
                          <span key={ref} style={{ fontFamily: 'var(--mono)', fontSize: '9px', padding: '2px 7px', background: 'var(--maroon-subtle)', border: '1px solid rgba(107,21,21,0.25)', color: '#F0B0B0', borderRadius: '4px' }}>
                            {ref.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selected.assigned_to && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '8px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '6px' }}>
                        Assigned to
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '8px' }}>
                          {selected.assigned_to.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-1)' }}>
                          {selected.assigned_to}
                        </span>
                      </div>
                    </div>
                  )}

                  {selected.remediation && (
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', marginBottom: '14px' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '8px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '8px' }}>
                        Remediation
                      </div>
                      <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '10px', fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--green)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                        {selected.remediation}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                    <button className="btn btn-primary btn-sm">Mark resolved</button>
                    <button className="btn btn-ghost btn-sm">Reassign</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
