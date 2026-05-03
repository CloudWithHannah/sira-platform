import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function ClientActivityLog({ client }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, [client.id]);

  const fetchLogs = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false })
      .limit(50);
    setLogs(data || []);
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';

  const fmtTs = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString('en-US', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).replace(',', '');
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">Activity log</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm">Export CSV</button>
        </div>
      </div>

      <div className="page">
        <div className="panel">
          <div className="panel-head">
            <span className="panel-head-title">{client.client_name} — last 50 events</span>
          </div>
          {loading ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', fontSize: '12px' }}>Loading…</div>
          ) : logs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
                </svg>
              </div>
              <div className="empty-title">No activity yet</div>
              <div className="empty-desc">Actions taken on this engagement will appear here.</div>
            </div>
          ) : (
            <table className="sira-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Engineer</th>
                  <th>Action</th>
                  <th>Resource</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id}>
                    <td className="code" style={{ fontSize: '9px' }}>{fmtTs(log.created_at)}</td>
                    <td style={{ fontSize: '12px' }}>{log.engineer_name || log.user_email || '—'}</td>
                    <td className="pri" style={{ fontSize: '12px' }}>{log.action}</td>
                    <td className="code" style={{ fontSize: '9px' }}>{log.resource || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
