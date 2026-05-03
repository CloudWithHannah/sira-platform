import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import HubShell from '../components/Hubshell';
import OnboardClientModal from '../components/OnboardClientModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showOnboardModal, setShowOnboardModal] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getCurrentDate = () =>
    new Date().toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).toUpperCase();

  const filteredClients = clients.filter(client => {
    switch (filter) {
      case 'active':    return client.status === 'active';
      case 'critical':  return client.status === 'active' && (client.critical_findings || 0) > 0;
      case 'reporting': return client.current_phase === 5;
      default:          return true;
    }
  });

  const stats = {
    activeEngagements: clients.filter(c => c.status === 'active').length,
    criticalTotal: clients.reduce((s, c) => s + (c.critical_findings || 0), 0),
    reportsDue: clients.filter(c => c.current_phase === 5).length,
    finalPhase: clients.filter(c => c.current_phase === 5).length,
    assignedToYou: 12,
  };

  const getRiskClass = (score) => {
    if (!score) return '';
    if (score >= 55) return 'risk-high';
    if (score >= 40) return 'risk-medium';
    return 'risk-low';
  };

  const getRiskLabel = (score) => {
    if (!score) return null;
    if (score >= 55) return `${score} HIGH`;
    if (score >= 40) return `${score} MED`;
    return `${score} LOW`;
  };

  const getPhaseLabel = (phase) => {
    const phases = { 1:'Onboarding', 2:'Discovery', 3:'Manual Review', 4:'DR Testing', 5:'Reporting' };
    return phases[phase] || 'Onboarding';
  };

  const getEngineers = (count) => {
    const pool = [
      { initials: 'AE', color: '#6B1515' },
      { initials: 'BO', color: '#1A4A5D' },
      { initials: 'CN', color: '#1A5D2A' },
      { initials: 'MI', color: '#4A3D1A' },
    ];
    return pool.slice(0, Math.min(count, 4));
  };

  const isDeadlineSoon = (deadline) => {
    if (!deadline) return false;
    return Math.ceil((new Date(deadline) - new Date()) / 86400000) <= 14;
  };

  return (
    <HubShell>
      {/* Header */}
      <div className="hub-header">
        <div className="hub-greeting">
          {getGreeting()}, <em>Hannah.</em>
        </div>
        <div className="hub-date">{getCurrentDate()}</div>

        {/* Stats */}
        <div className="hub-stats">
          <div className="hub-stat">
            <div className="hub-stat-val">{stats.activeEngagements}</div>
            <div className="hub-stat-lbl">Active engagements</div>
          </div>
          <div className="hub-stat">
            <div className={`hub-stat-val ${stats.criticalTotal > 0 ? 'red' : ''}`}>{stats.criticalTotal}</div>
            <div className="hub-stat-lbl">Critical findings (all clients)</div>
          </div>
          <div className="hub-stat">
            <div className={`hub-stat-val ${stats.reportsDue > 0 ? 'amber' : ''}`}>{stats.reportsDue}</div>
            <div className="hub-stat-lbl">Reports due this week</div>
          </div>
          <div className="hub-stat">
            <div className={`hub-stat-val ${stats.finalPhase > 0 ? 'green' : ''}`}>{stats.finalPhase}</div>
            <div className="hub-stat-lbl">Engagements in final phase</div>
          </div>
          <div className="hub-stat">
            <div className="hub-stat-val">{stats.assignedToYou}</div>
            <div className="hub-stat-lbl">Findings assigned to you</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="hub-controls">
        <div className="hub-controls-left">
          <span className="hub-section-title">Client engagements</span>
          <div className="filter-tabs">
            {[
              { id: 'all',       label: 'All' },
              { id: 'active',    label: 'Active' },
              { id: 'critical',  label: 'Critical' },
              { id: 'reporting', label: 'Reporting' },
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
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowOnboardModal(true)}
          style={{ fontSize: '11px' }}
        >
          + New engagement
        </button>
      </div>

      {/* Cards grid */}
      <div className="engagements-grid">
        {loading ? (
          <div className="eng-loading">Loading engagements…</div>
        ) : (
          <>
            {filteredClients.map(client => {
              const engineers = getEngineers(client.engineers_assigned || 0);
              const deadlineSoon = isDeadlineSoon(client.deadline);
              const isUrgent = (client.critical_findings || 0) > 0;
              const riskLabel = getRiskLabel(client.risk_score);

              return (
                <div
                  key={client.id}
                  className={`eng-card ${isUrgent ? 'urgent' : ''}`}
                  onClick={() => navigate(`/client/${client.id}`)}
                >
                  <div className="eng-card-stripe" style={{ background: client.brand_color || 'var(--maroon)' }} />

                  <div className="eng-card-head">
                    <div className="eng-client-id">
                      <div className="eng-color-chip" style={{ background: client.brand_color || 'var(--maroon)' }} />
                      <div>
                        <div className="eng-client-name">{client.client_name}</div>
                        <div className="eng-client-sector">{client.sector || 'Finance'}</div>
                      </div>
                    </div>
                    {riskLabel && (
                      <div className={`eng-risk-pill ${getRiskClass(client.risk_score)}`}>
                        {riskLabel}
                      </div>
                    )}
                  </div>

                  <div className="eng-card-body">
                    <div className="eng-phase-row">
                      <div className="eng-phase-dots">
                        {[1,2,3,4,5].map(phase => {
                          const cur = client.current_phase || 1;
                          return (
                            <div
                              key={phase}
                              className={`eng-phase-dot ${phase < cur ? 'done' : phase === cur ? 'active' : ''}`}
                            />
                          );
                        })}
                      </div>
                      <span className="eng-phase-label">
                        Phase {client.current_phase || 1} — {getPhaseLabel(client.current_phase || 1)}
                      </span>
                    </div>

                    <div className="eng-mini-metrics">
                      <div className="eng-mini-m">
                        <div className="eng-mini-val" style={{ color: (client.critical_findings||0) > 0 ? 'var(--red)' : 'var(--green)' }}>
                          {client.critical_findings || 0}
                        </div>
                        <div className="eng-mini-lbl">Critical</div>
                      </div>
                      <div className="eng-mini-m">
                        <div className="eng-mini-val" style={{ color: 'var(--amber)' }}>
                          {client.high_findings || 0}
                        </div>
                        <div className="eng-mini-lbl">High</div>
                      </div>
                      <div className="eng-mini-m">
                        <div className="eng-mini-val" style={{ color: 'var(--green)' }}>
                          {client.passed_controls || 0}
                        </div>
                        <div className="eng-mini-lbl">Passed</div>
                      </div>
                      <div className="eng-mini-m">
                        <div className="eng-mini-val" style={{ color: (client.ndpr_violations||0) > 0 ? 'var(--amber)' : 'var(--green)' }}>
                          {client.ndpr_violations || 0}
                        </div>
                        <div className="eng-mini-lbl">NDPR</div>
                      </div>
                    </div>
                  </div>

                  <div className="eng-card-footer">
                    <div className="eng-engineer-row">
                      {engineers.map((eng, i) => (
                        <div key={i} className="eng-avatar-sm" style={{ background: eng.color }}>
                          {eng.initials}
                        </div>
                      ))}
                    </div>
                    <span className={`eng-deadline ${deadlineSoon ? 'soon' : ''}`}>
                      {client.deadline
                        ? `Due ${new Date(client.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                        : 'No deadline'}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="eng-card-new" onClick={() => setShowOnboardModal(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              <span className="eng-card-new-label">New engagement</span>
            </div>
          </>
        )}
      </div>

      <OnboardClientModal
        isOpen={showOnboardModal}
        onClose={() => { setShowOnboardModal(false); fetchClients(); }}
      />
    </HubShell>
  );
}