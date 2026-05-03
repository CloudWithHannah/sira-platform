import React from 'react';
import { useNavigate } from 'react-router-dom';
import Themepeeltoggle from './Themepeeltoggle';

export default function ClientContextBar({ client, onEdit, onDelete }) {
  const navigate = useNavigate();

  const getRiskClass = (score) => {
    if (!score) return '';
    if (score >= 70) return 'red';
    if (score >= 55) return 'red';
    if (score >= 40) return 'amber';
    return 'green';
  };

  const getPhaseLabel = (phase) => {
    const phases = {
      1: 'Onboarding',
      2: 'Discovery',
      3: 'Manual Review',
      4: 'DR Testing',
      5: 'Reporting'
    };
    return phases[phase] || 'Onboarding';
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return '—';
    return new Date(deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isDeadlineSoon = (deadline) => {
    if (!deadline) return false;
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return days <= 14;
  };

  return (
    <div className="ctx-bar">
      {/* Client identity */}
      <div className="ctx-client">
        <div 
          className="ctx-chip"
          style={{ background: client.brand_color || 'var(--maroon)' }}
        />
        <div>
          <div className="ctx-client-name">{client.client_name}</div>
          <div className="ctx-client-sector">{client.sector || 'Finance'}</div>
        </div>
      </div>

      {/* Metadata */}
      <div className="ctx-meta">
        <div className="ctx-meta-item">
          <div className="ctx-meta-label">Risk score</div>
          <div className={`ctx-meta-val ${getRiskClass(client.risk_score)}`}>
            {client.risk_score ? `${client.risk_score} / 100` : '—'}
          </div>
        </div>

        <div className="ctx-meta-item">
          <div className="ctx-meta-label">Phase</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div className="ctx-phase-dots">
              {[1, 2, 3, 4, 5].map(phase => {
                const currentPhase = client.current_phase || 1;
                let dotClass = '';
                if (phase < currentPhase) dotClass = 'done';
                else if (phase === currentPhase) dotClass = 'active';
                return <div key={phase} className={`ctx-phase-dot ${dotClass}`} />;
              })}
            </div>
            <div className="ctx-meta-val" style={{ fontSize: '11px' }}>
              {getPhaseLabel(client.current_phase || 1)}
            </div>
          </div>
        </div>

        <div className="ctx-meta-item">
          <div className="ctx-meta-label">Last scan</div>
          <div className="ctx-meta-val">
            {client.last_scan_at 
              ? new Date(client.last_scan_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'Never'}
          </div>
        </div>

        <div className="ctx-meta-item">
          <div className="ctx-meta-label">Critical</div>
          <div className={`ctx-meta-val ${(client.critical_findings || 0) > 0 ? 'red' : ''}`}>
            {client.critical_findings || 0}
          </div>
        </div>

        <div className="ctx-meta-item">
          <div className="ctx-meta-label">Deadline</div>
          <div className={`ctx-meta-val ${isDeadlineSoon(client.deadline) ? 'amber' : ''}`}>
            {formatDeadline(client.deadline)}
          </div>
        </div>
      </div>

      {/* Right: Actions + Theme toggle */}
      <div className="ctx-right">
        <button className="btn btn-ghost btn-sm" onClick={onEdit}>
          Edit
        </button>
        <button
          className="btn btn-sm"
          onClick={onDelete}
          style={{
            background: 'var(--red-bg)',
            color: 'var(--red)',
            border: '1px solid var(--red-border)',
          }}
        >
          Delete
        </button>
        <Themepeeltoggle />
      </div>
    </div>
  );
}