import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function ClientScanRuns({ client }) {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRuns();
  }, [client.id]);

  const fetchRuns = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('scan_runs')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false });
    setRuns(data || []);
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';

  const fmtDate = (ts) =>
    ts ? new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">Scan runs</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm">Compare runs</button>
          <button className="btn btn-primary btn-sm">Run new scan</button>
        </div>
      </div>

      <div className="page">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '4px' }}>
              {loading ? 'Loading…' : `${runs.length} scan run${runs.length !== 1 ? 's' : ''} for this engagement`}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>
              Each run is a complete snapshot of the client environment at that point in time.
            </div>
          </div>
        </div>

        {!loading && runs.length === 0 && (
          <div className="panel">
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2m5-9h4m-2-2v4"/>
                </svg>
              </div>
              <div className="empty-title">No scan runs yet</div>
              <div className="empty-desc">Launch your first scan to begin discovering security issues.</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '8px' }}>Launch first scan</button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {runs.map((run, i) => {
            const isLatest = i === 0;
            const riskColor = (run.risk_score || 0) >= 70 ? 'var(--red)' : (run.risk_score || 0) >= 50 ? 'var(--amber)' : 'var(--green)';
            return (
              <div
                key={run.id}
                className="panel"
                style={{ opacity: isLatest ? 1 : 0.8 - i * 0.05, cursor: 'pointer' }}
              >
                <div
                  className="panel-head"
                  style={isLatest ? { background: 'var(--green-bg)', borderBottomColor: 'var(--green-border)' } : {}}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`dot dot-${isLatest ? 'green' : 'dim'}`}></span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-1)' }}>
                      Run #{runs.length - i} — {fmtDate(run.created_at)}
                    </span>
                    {isLatest && (
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', padding: '2px 7px', background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid var(--green-border)', borderRadius: 'var(--r-sm)' }}>
                        Latest
                      </span>
                    )}
                    {i === runs.length - 1 && runs.length > 1 && (
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', padding: '2px 7px', background: 'var(--blue-bg)', color: 'var(--blue)', border: '1px solid var(--blue-border)', borderRadius: 'var(--r-sm)' }}>
                        Baseline
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {run.initiated_by && (
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)' }}>
                        Initiated by {run.initiated_by}
                      </span>
                    )}
                    <button className="btn btn-ghost btn-sm">Open</button>
                  </div>
                </div>

                <div style={{ padding: '14px 16px', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '1px' }}>
                  {[
                    { label: 'Risk score', val: run.risk_score || '—', color: riskColor },
                    { label: 'Critical', val: run.critical_findings ?? '—', color: 'var(--red)' },
                    { label: 'High', val: run.high_findings ?? '—', color: 'var(--amber)' },
                    { label: 'Passed', val: run.passed_controls ?? '—', color: 'var(--green)' },
                    { label: 'Tools', val: run.tools_used || 'N/A', color: 'var(--text-2)', mono: false },
                  ].map(col => (
                    <div key={col.label}>
                      <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '4px' }}>
                        {col.label}
                      </div>
                      <div style={{ fontFamily: col.mono === false ? 'inherit' : 'var(--mono)', fontSize: col.mono === false ? '11px' : '18px', fontWeight: 600, color: col.color }}>
                        {col.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
