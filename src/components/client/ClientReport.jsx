import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const PILL_STYLES = {
  TECHNICAL:  { bg: 'var(--blue-bg)',  color: 'var(--blue)',  border: 'var(--blue-border)'  },
  EXECUTIVE:  { bg: 'var(--green-bg)', color: 'var(--green)', border: 'var(--green-border)' },
  ROADMAP:    { bg: 'var(--amber-bg)', color: 'var(--amber)', border: 'var(--amber-border)' },
  COMPLIANCE: { bg: 'var(--red-bg)',   color: 'var(--red)',   border: 'var(--red-border)'   },
};

export default function ClientReports({ client }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, [client.id]);

  const fetchReports = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reports')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false });
    setReports(data || []);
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
            <span className="topbar-crumb-active">Reports</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-primary btn-sm">Generate report</button>
        </div>
      </div>

      <div className="page">
        {loading ? (
          <div style={{ color: 'var(--text-3)', fontSize: '13px' }}>Loading…</div>
        ) : reports.length === 0 ? (
          <div className="panel">
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/>
                </svg>
              </div>
              <div className="empty-title">No reports yet</div>
              <div className="empty-desc">Generate a report once findings have been reviewed and validated.</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '8px' }}>Generate first report</button>
            </div>
          </div>
        ) : (
          <div>
            {reports.map(report => {
              const style = PILL_STYLES[report.report_type] || PILL_STYLES.TECHNICAL;
              return (
                <div key={report.id} className="report-card">
                  <div>
                    <div className="report-title">{report.title}</div>
                    <div className="report-meta">
                      {fmtDate(report.created_at)} · {client.client_name}
                      {report.finding_count ? ` · ${report.finding_count} findings` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span
                      className="report-pill"
                      style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}
                    >
                      {report.report_type || 'TECHNICAL'}
                    </span>
                    <button className="btn btn-ghost btn-sm">Download</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
