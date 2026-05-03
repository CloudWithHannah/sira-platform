import React, { useState } from 'react';
import HubShell from '../components/Hubshell';

const MOCK_LOGS = [
  { id: 1,  ts: '2026-04-18 09:14', user: 'N. Opara',   action: 'Initiated scan run #3',      resource: 'FidelityBank Nigeria',   type: 'scan'    },
  { id: 2,  ts: '2026-04-18 09:02', user: 'A. Eze',     action: 'Assigned finding F-0041',    resource: 's3://audit-archive-2024', type: 'finding' },
  { id: 3,  ts: '2026-04-18 08:55', user: 'B. Okonkwo', action: 'Marked F-0033 resolved',     resource: 'sg-0a1b2c3d',            type: 'finding' },
  { id: 4,  ts: '2026-04-17 16:30', user: 'N. Opara',   action: 'Onboarded new client',       resource: 'HealthChain Africa',     type: 'client'  },
  { id: 5,  ts: '2026-04-17 14:10', user: 'C. Nwosu',   action: 'Exported executive summary', resource: 'FinraApp Ltd',           type: 'report'  },
  { id: 6,  ts: '2026-04-17 11:45', user: 'A. Eze',     action: 'Initiated scan run #2',      resource: 'GovPayNG',               type: 'scan'    },
  { id: 7,  ts: '2026-04-17 10:00', user: 'M. Ibrahim', action: 'Added team member',          resource: 'C. Nwosu',               type: 'admin'   },
  { id: 8,  ts: '2026-04-16 15:22', user: 'N. Opara',   action: 'Generated NDPR report',      resource: 'FidelityBank Nigeria',   type: 'report'  },
  { id: 9,  ts: '2026-04-16 09:00', user: 'B. Okonkwo', action: 'Initiated scan run #1',      resource: 'TechStartupNG',          type: 'scan'    },
  { id: 10, ts: '2026-04-15 17:30', user: 'N. Opara',   action: 'Onboarded new client',       resource: 'GovPayNG',               type: 'client'  },
];

const TYPE_STYLE = {
  scan:    { color: 'var(--blue)',  bg: 'var(--blue-bg)',  border: 'var(--blue-border)'  },
  finding: { color: 'var(--amber)', bg: 'var(--amber-bg)', border: 'var(--amber-border)' },
  report:  { color: 'var(--green)', bg: 'var(--green-bg)', border: 'var(--green-border)' },
  client:  { color: 'var(--text-2)', bg: 'var(--surface-2)', border: 'var(--border)'    },
  admin:   { color: 'var(--red)',   bg: 'var(--red-bg)',   border: 'var(--red-border)'   },
};

export default function AuditLogs() {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? MOCK_LOGS : MOCK_LOGS.filter(l => l.type === filter);

  return (
    <HubShell>
      <div style={{ padding: '20px 28px 0', flexShrink: 0 }}>
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '20px', fontWeight: 300, color: 'var(--text-1)', letterSpacing: '-0.02em', marginBottom: '2px' }}>
            Audit Logs
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', letterSpacing: '0.06em' }}>
            ACTIVITY TRAIL
          </div>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div className="filter-tabs">
            {[
              { id: 'all',     label: 'All' },
              { id: 'scan',    label: 'Scans' },
              { id: 'finding', label: 'Findings' },
              { id: 'report',  label: 'Reports' },
              { id: 'client',  label: 'Clients' },
              { id: 'admin',   label: 'Admin' },
            ].map(tab => (
              <button
                key={tab.id}
                className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm">Export CSV</button>
        </div>
      </div>

      <div style={{ padding: '0 28px 28px', overflowY: 'auto', flex: 1 }}>
        <div className="panel">
          <div className="panel-head">
            <span className="panel-head-title">Activity — last 7 days</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)' }}>
              {filtered.length} events
            </span>
          </div>
          <table className="sira-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Engineer</th>
                <th>Action</th>
                <th>Resource</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(log => {
                const s = TYPE_STYLE[log.type] || TYPE_STYLE.client;
                return (
                  <tr key={log.id}>
                    <td className="code" style={{ fontSize: '10px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{log.ts}</td>
                    <td style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-1)' }}>{log.user}</td>
                    <td className="pri" style={{ fontSize: '12px' }}>{log.action}</td>
                    <td className="code" style={{ fontSize: '10px', color: 'var(--text-2)' }}>{log.resource}</td>
                    <td>
                      <span style={{
                        fontFamily: 'var(--mono)', fontSize: '9px', fontWeight: 600,
                        letterSpacing: '0.06em', textTransform: 'uppercase',
                        padding: '2px 7px', borderRadius: 'var(--r-sm)',
                        background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                      }}>
                        {log.type}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-title">No events match this filter</div>
            </div>
          )}
        </div>
      </div>
    </HubShell>
  );
}