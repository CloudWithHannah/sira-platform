import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function ClientDRTesting({ client }) {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTests();
  }, [client.id]);

  const fetchTests = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('dr_tests')
      .select('*')
      .eq('client_id', client.id)
      .order('run_date', { ascending: false });
    setTests(data || []);
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';
  const fmtDate = (ts) =>
    ts ? new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—';

  const passed = tests.filter(t => t.status === 'passed').length;
  const total = tests.length;

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">DR Testing</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-primary btn-sm">Run failover test</button>
        </div>
      </div>

      <div className="page">
        <div className="metric-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '16px' }}>
          <div className="metric-cell">
            <div className="metric-cell-label">RTO target</div>
            <div className="metric-cell-val">{client.rto_target || '15m'}</div>
            <div className="metric-cell-delta">Recovery Time Objective</div>
          </div>
          <div className="metric-cell">
            <div className="metric-cell-label">RPO target</div>
            <div className="metric-cell-val">{client.rpo_target || '5m'}</div>
            <div className="metric-cell-delta">Recovery Point Objective</div>
          </div>
          <div className="metric-cell">
            <div className="metric-cell-label">Tests passed</div>
            <div className={`metric-cell-val ${total > 0 && passed === total ? 'green' : 'amber'}`}>
              {total > 0 ? `${passed}/${total}` : '—'}
            </div>
            <div className="metric-cell-delta">
              <span className={`dot dot-${total > 0 && passed === total ? 'green' : 'amber'}`}></span>
              Last 30 days
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <span className="panel-head-title">{client.client_name} DR test results</span>
          </div>
          {loading ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', fontSize: '12px' }}>Loading…</div>
          ) : tests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15"/>
                </svg>
              </div>
              <div className="empty-title">No DR tests yet</div>
              <div className="empty-desc">Run your first failover test to validate recovery objectives.</div>
            </div>
          ) : (
            <table className="sira-table">
              <thead>
                <tr>
                  <th>Test ID</th>
                  <th>Scenario</th>
                  <th>Region</th>
                  <th>Status</th>
                  <th>RTO</th>
                  <th>RPO</th>
                  <th>Run date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tests.map(test => {
                  const isPassed = test.status === 'passed';
                  return (
                    <tr key={test.id}>
                      <td className="code" style={{ color: 'var(--text-3)' }}>{test.test_id || `DR-${String(test.id).slice(-3)}`}</td>
                      <td className="pri" style={{ fontSize: '12px' }}>{test.scenario}</td>
                      <td className="code" style={{ fontSize: '9px' }}>{test.region || '—'}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span className={`dot dot-${isPassed ? 'green' : 'red'}`}></span>
                          <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: isPassed ? 'var(--green)' : 'var(--red)' }}>
                            {isPassed ? 'Passed' : 'Failed'}
                          </span>
                        </span>
                      </td>
                      <td className="code" style={{ color: isPassed ? 'var(--green)' : 'var(--red)', fontSize: '10px' }}>
                        {test.rto_actual || 'N/A'}
                      </td>
                      <td className="code" style={{ color: isPassed ? 'var(--green)' : 'var(--red)', fontSize: '10px' }}>
                        {test.rpo_actual || 'N/A'}
                      </td>
                      <td className="code" style={{ fontSize: '9px' }}>{fmtDate(test.run_date)}</td>
                      <td>
                        <button className={`btn btn-sm ${isPassed ? 'btn-ghost' : 'btn-primary'}`}>Re-run</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
