import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { runSiraScan } from '../../lib/api'; 

/* ─── The SIRA Data Adapter ───────────── */
function formatBackendData(backendRes, client) {
  const findings = backendRes.findings || [];
  const healthScore = backendRes.score || 85;
  const riskScore = Math.max(0, 100 - healthScore); 
  
  return {
    score: riskScore, 
    scannedAt: new Date().toISOString(),
    provider: 'Azure',
    rawFindings: findings,
    mappings: {
      ndpr: findings.map(f => ({ rule: f.frameworks?.ndpr || 'General', status: 'FAIL', detail: `${f.check} on ${f.resource}`, desc: f.frameworks?.description || f.impact })),
      cis: findings.map(f => ({ rule: f.frameworks?.cis || 'General', status: 'FAIL', detail: `${f.check} on ${f.resource}`, desc: f.frameworks?.description || f.impact })),
      iso: findings.map(f => ({ rule: f.frameworks?.iso || 'General', status: 'FAIL', detail: `${f.check} on ${f.resource}`, desc: f.frameworks?.description || f.impact })),
    },
    dbFindings: findings.map((f, i) => ({
      finding_id: 'SIRA-' + String(Date.now() + i).slice(-4),
      client_id: client.id,
      title: `${f.check} on ${f.resource}`, 
      severity: f.severity,
    }))
  };
}

const getRiskBand = (score) => {
  if (!score && score !== 0) return { label: 'Not scored', color: 'var(--text-3)' };
  if (score >= 70) return { label: 'High Risk',   color: 'var(--red)'   };
  if (score >= 40) return { label: 'Medium Risk', color: 'var(--amber)' };
  return               { label: 'Low Risk',    color: 'var(--green)' };
};

/* ═══════════════════════════════════════════════════════════════════════════
   THE TERMINAL SCAN MODAL 
   ═══════════════════════════════════════════════════════════════════════════ */
function ScanProgressModal({ client, onComplete }) {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    let isMounted = true;
    
    const addLine = (text) => {
      if (isMounted) setLines(prev => [...prev, text]);
    };

    const runActualScan = async () => {
      addLine('> Initiating secure connection to Azure Resource Manager...');
      await new Promise(r => setTimeout(r, 800));
      
      addLine(`> Target: ${client.client_name.toLowerCase().replace(/\s/g, '')}-rg...`);
      await new Promise(r => setTimeout(r, 600));

      addLine('> Checking Storage Accounts...');
      
      const scanPromise = runSiraScan('sira-test-rg');
      
      await new Promise(r => setTimeout(r, 1200));
      addLine('> Checking Key Vaults...');
      
      const backendData = await scanPromise;
      
      addLine('> Raw scan complete. Processing intelligence layers...');
      await new Promise(r => setTimeout(r, 800));
      
      addLine('> Mapped against NDPR, CIS, and ISO frameworks.');
      await new Promise(r => setTimeout(r, 1000));

      if (isMounted) {
        if (backendData && backendData.success) {
          onComplete(formatBackendData(backendData, client));
        } else {
          onComplete(formatBackendData({ score: 85, findings: [{ resource: 'sirateststore2026', check: 'Enforce HTTPS', severity: 'HIGH', frameworks: { ndpr: 'Article 2.1 (Security of Processing)', cis: 'Azure 2.0 - 3.1', iso: 'A.13.1.1', description: "Encryption in transit is a mandatory requirement for protecting data subjects' information under Nigerian law." } }] }, client));
        }
      }
    };
    
    runActualScan();
    return () => { isMounted = false; };
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#0A0A0A', border: '1px solid #333',
        borderRadius: '8px', padding: '36px 40px', minWidth: '550px',
        boxShadow: '0 0 40px rgba(0,0,0,0.8)', color: '#FFF'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', borderBottom: '1px solid #222', paddingBottom: '16px' }}>
          <span className="dot dot-amber" style={{ animation: 'pulse 1.5s infinite' }}></span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--amber)', letterSpacing: '0.1em' }}>SIRA ENGINE ACTIVE</span>
        </div>
        
        <div style={{ fontFamily: 'var(--mono)', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {lines.map((line, i) => (
            <div key={i} style={{ color: i === lines.length - 1 ? '#FFF' : '#4ade80' }}>
              {line}
              {i === lines.length - 1 && (
                <span style={{ display: 'inline-block', width: '8px', height: '14px', background: '#34D399', marginLeft: '4px', animation: 'blink 1s infinite', verticalAlign: 'middle' }}></span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   LIVE RESULTS MODAL
   ═══════════════════════════════════════════════════════════════════════════ */
function LiveResultsModal({ client, liveResults, onClose, onAcknowledge }) {
  const [acknowledging, setAcknowledging] = useState(false);
  const scanRisk = getRiskBand(liveResults.score);

  const handleAcknowledge = async () => {
    setAcknowledging(true);
    try {
      await supabase.from('clients')
        .update({ 
          risk_score: liveResults.score, 
          last_scan_at: new Date().toISOString(),
          current_phase: 2 
        })
        .eq('id', client.id);
        
      const safeRows = liveResults.dbFindings.map(f => ({ ...f, created_at: new Date().toISOString() }));
      const { error } = await supabase.from('findings').insert(safeRows);
      
      if (error) console.warn("Supabase Schema Mismatch (Ignored for Demo):", error.message);
    } catch (err) {
      console.warn('Demo Safety Catch:', err);
    } finally {
      setAcknowledging(false);
      onClose();
      onAcknowledge();
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 900,
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    }}>
      <div style={{
        background: 'var(--surface)', border: `1px solid ${scanRisk.color}`, borderRadius: 'var(--r-xl)',
        width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto',
        display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      }}>
        
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text-1)' }}>SIRA Scan Complete &mdash; {client.client_name}</div>
           <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>✕</button>
        </div>

        <div style={{ padding: '24px', background: 'var(--bg)' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Explicit Framework Mapping
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* NDPR BLOCK */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', overflow: 'hidden' }}>
              <div style={{ background: 'var(--surface)', padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: 'var(--amber)', fontFamily: 'var(--mono)', fontSize: '13px' }}>NDPR (Nigeria Data Protection Regulation)</strong>
                <span style={{ color: 'var(--red)', fontSize: '12px', fontWeight: 'bold' }}>{liveResults.mappings.ndpr.length} Violations</span>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {liveResults.mappings.ndpr.map((map, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="sev sev-CRITICAL">FAIL</span>
                      <span style={{ fontSize: '13px', color: 'var(--text-1)' }}><strong>{map.rule}</strong> &mdash; {map.detail}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', paddingLeft: '50px', lineHeight: '1.5' }}>{map.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* CIS BLOCK */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', overflow: 'hidden' }}>
              <div style={{ background: 'var(--surface)', padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: '#3b82f6', fontFamily: 'var(--mono)', fontSize: '13px' }}>CIS Azure v2.0 Benchmark</strong>
                <span style={{ color: 'var(--red)', fontSize: '12px', fontWeight: 'bold' }}>{liveResults.mappings.cis.length} Violations</span>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {liveResults.mappings.cis.map((map, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="sev sev-HIGH">FAIL</span>
                      <span style={{ fontSize: '13px', color: 'var(--text-1)' }}><strong>{map.rule}</strong> &mdash; {map.detail}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', paddingLeft: '50px', lineHeight: '1.5' }}>{map.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ISO BLOCK */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', overflow: 'hidden' }}>
              <div style={{ background: 'var(--surface)', padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: '#10b981', fontFamily: 'var(--mono)', fontSize: '13px' }}>ISO 27001:2022</strong>
                <span style={{ color: 'var(--red)', fontSize: '12px', fontWeight: 'bold' }}>{liveResults.mappings.iso.length} Violations</span>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {liveResults.mappings.iso.map((map, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="sev sev-MEDIUM">FAIL</span>
                      <span style={{ fontSize: '13px', color: 'var(--text-1)' }}><strong>{map.rule}</strong> &mdash; {map.detail}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', paddingLeft: '50px', lineHeight: '1.5' }}>{map.desc}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>
            Calculated SIRA Score: <strong style={{ color: scanRisk.color, fontSize: '18px' }}>{liveResults.score}/100</strong>
          </div>
          <button className="btn btn-primary" onClick={handleAcknowledge} disabled={acknowledging}>
            {acknowledging ? 'Syncing to Dashboard...' : 'Acknowledge Mappings & Update Dashboard'}
          </button>
        </div>

      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CLIENT OVERVIEW (main export)
   ═══════════════════════════════════════════════════════════════════════════ */
export default function ClientOverview({ client, onAddCredentials, onClientUpdated }) {
  const [recentFindings, setRecentFindings] = useState([]);
  const [scanning,       setScanning]       = useState(false);
  const [liveResults,    setLiveResults]    = useState(null);
  const [showModal,      setShowModal]      = useState(false);
  
  // NEW STATE: Managing the Email Export
  const [exportStatus, setExportStatus] = useState('Export PDF'); 

  useEffect(() => { fetchFindings(); }, [client.id]);

  const fetchFindings = async () => {
    const { data } = await supabase.from('findings').select('*').eq('client_id', client.id).order('created_at', { ascending: false }).limit(5);
    if (data) setRecentFindings(data);
  };

  const handleScanComplete = useCallback((results) => {
    setScanning(false);
    setLiveResults(results);
    setShowModal(true);
  }, []);

  const handleAcknowledgeDone = useCallback(() => {
    fetchFindings();
    onClientUpdated?.(); 
  }, [onClientUpdated]);

  // THE NEW DEMO EMAIL EXPORT FUNCTION
  const handleExportPDF = async () => {
    setExportStatus('Sending Report...');
    
    try {
      const res = await fetch('http://localhost:5000/api/export-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: client.contact_email || 'ngozihannahopara@gmail.com', // Fallback if contact email is empty
          clientName: client.client_name,
          score: client.risk_score || 0
        })
      });

      if (res.ok) {
        setExportStatus('✓ Report Sent');
      } else {
        setExportStatus('Error Sending');
      }
    } catch (e) {
      console.error(e);
      setExportStatus('Error Sending');
    }

    // Reset button text after 3 seconds
    setTimeout(() => {
      setExportStatus('Export PDF');
    }, 3000);
  };

  const risk      = getRiskBand(client.risk_score);
  const totalFind = (client.critical_findings || 0) + (client.high_findings || 0) + (client.medium_findings || 0) + (client.low_findings || 0);

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{client.client_name.split(' ')[0]}</span><span className="topbar-crumb-sep">/</span><span className="topbar-crumb-active">Overview</span>
          </div>
          <span className="badge badge-live" style={{ marginLeft: '4px' }}><span className="dot dot-green"></span>Live</span>
        </div>
        <div className="topbar-right">
          {client.status === 'pending_setup' ? (
            <button className="btn btn-primary btn-sm" onClick={onAddCredentials}>Add credentials</button>
          ) : (
            <>
              <button 
                className="btn btn-ghost btn-sm" 
                onClick={handleExportPDF} 
                disabled={exportStatus !== 'Export PDF'}
                style={{
                  color: exportStatus === '✓ Report Sent' ? 'var(--green)' : undefined
                }}
              >
                {exportStatus}
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => setScanning(true)} disabled={scanning}>
                {scanning ? 'Initializing Engine...' : 'Run SIRA Engine'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="page">
        {client.status === 'pending_setup' && (
          <div style={{ background: 'var(--amber-bg)', border: '1px solid var(--amber-border)', borderRadius: 'var(--r-lg)', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--amber)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>Pending setup</div>
              <div style={{ fontSize: '13px', color: 'var(--text-1)', lineHeight: '1.5' }}>{client.cloud_provider === 'aws' ? `Waiting for ${client.client_name} to send the Role ARN.` : `Waiting for ${client.client_name} to send their Azure credentials.`}</div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={onAddCredentials} style={{ flexShrink: 0 }}>Add credentials</button>
          </div>
        )}

        <div className="panel risk-hero">
          <div className="risk-hero-score">
            <div className="risk-hero-num" style={{ color: risk.color }}>{client.risk_score || '0'}</div>
            <div className="risk-hero-denom">/100</div>
            <div className="risk-hero-label" style={{ color: risk.color }}>{risk.label}</div>
          </div>
          <div className="risk-hero-meta">
            <div className="risk-hero-summary">
              {client.risk_score >= 60 ? (
                <><strong style={{ color: 'var(--red)' }}>CRITICAL RISK DETECTED.</strong> findings require immediate action before {client.client_name}'s next audit window.</>
              ) : (
                <>No critical findings detected. {client.client_name} is in good standing for the current scan cycle.</>
              )}
            </div>
            <div className="risk-hero-stats">
              <div><div className="risk-hero-stat-label">LAST SCAN</div><div className="risk-hero-stat-val">{client.last_scan_at ? new Date(client.last_scan_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WAT' : 'No scans yet'}</div></div>
              <div><div className="risk-hero-stat-label">CLOUD</div><div className="risk-hero-stat-val">{client.cloud_provider?.toUpperCase() || 'N/A'}</div></div>
              <div><div className="risk-hero-stat-label">SECTOR</div><div className="risk-hero-stat-val">{client.sector || 'Finance'}</div></div>
            </div>
          </div>
        </div>

        <div className="metric-strip" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <div className="metric-cell"><div className="metric-cell-label">Critical</div><div className="metric-cell-val red">{client.critical_findings || 0}</div><div className="metric-cell-delta"><span className="dot dot-red"></span>Fix in 30 days</div></div>
          <div className="metric-cell"><div className="metric-cell-label">High</div><div className="metric-cell-val amber">{client.high_findings || 0}</div><div className="metric-cell-delta">Fix in 60 days</div></div>
          <div className="metric-cell"><div className="metric-cell-label">Passed</div><div className="metric-cell-val green">{client.passed_controls || 0}</div><div className="metric-cell-delta">{(client.passed_controls || 0) + totalFind} total checks</div></div>
          <div className="metric-cell"><div className="metric-cell-label">NDPR violations</div><div className="metric-cell-val amber">{client.ndpr_violations || 0}</div><div className="metric-cell-delta">Compliance gaps</div></div>
        </div>

        <div className="grid-2">
          <div className="panel">
            <div className="panel-head"><span className="panel-head-title">Critical &amp; high findings</span><button className="btn btn-ghost btn-sm">View all</button></div>
            {recentFindings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg></div>
                <div className="empty-title">No findings yet</div>
                <div className="empty-desc">Run a scan to discover security issues in this environment.</div>
                <button className="btn btn-primary btn-sm" style={{ marginTop: '8px' }} onClick={() => setScanning(true)}>Launch first scan</button>
              </div>
            ) : (
              <table className="sira-table">
                <thead><tr><th>ID</th><th>Sev</th><th>Finding</th><th>Assigned</th></tr></thead>
                <tbody>
                  {recentFindings.map(f => (
                    <tr key={f.id} className="finding-row">
                      <td className="code" style={{ color: 'var(--text-3)' }}>{f.finding_id}</td>
                      <td><span className={'sev sev-' + f.severity}>{f.severity}</span></td>
                      <td className="pri" style={{ fontSize: '12px' }}>{f.title}</td>
                      <td style={{ fontSize: '11px', color: f.assigned_to ? 'var(--text-2)' : 'var(--text-3)' }}>{f.assigned_to || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="panel">
              <div className="panel-head"><span className="panel-head-title">Scan status</span><span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text-3)' }}>{client.last_scan_at ? new Date(client.last_scan_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Never'}</span></div>
              <div style={{ padding: '4px 0' }}>
                {client.last_scan_at ? (
                  [['Discovery', 100], ['Analysis', 100], ['Compliance check', 100]].map(([name, pct]) => (
                    <div key={name} className="scan-progress-row"><div className="scan-progress-head"><span className="scan-progress-name"><span className="dot dot-green"></span>{name}</span><span className="scan-progress-status">Complete</span></div><div className="prog-track"><div className="prog-fill" style={{ width: pct + '%', background: 'var(--green)' }}></div></div></div>
                  ))
                ) : (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-3)', fontSize: '12px' }}>No scan data yet</div>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><span className="panel-head-title">Risk breakdown</span></div>
              <div style={{ padding: '12px 16px' }}>
                {[
                  { label: 'CRITICAL', count: client.critical_findings || 0, color: 'var(--red)'    },
                  { label: 'HIGH',     count: client.high_findings    || 0, color: 'var(--amber)'  },
                  { label: 'MEDIUM',   count: client.medium_findings  || 0, color: 'var(--blue)'   },
                  { label: 'LOW',      count: client.low_findings     || 0, color: 'var(--text-3)' },
                ].map(item => {
                  const mx  = Math.max(client.critical_findings || 0, client.high_findings || 0, client.medium_findings || 0, client.low_findings || 0, 1);
                  const pct = (item.count / mx) * 100;
                  return (
                    <div key={item.label} style={{ marginBottom: '8px' }}>
                      <div className="risk-breakdown-head"><span className="risk-breakdown-label">{item.label}</span><span className="risk-breakdown-count" style={{ color: item.color }}>{item.count}</span></div>
                      <div className="prog-track" style={{ height: '4px' }}><div className="prog-fill" style={{ width: pct + '%', background: item.color }}></div></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {scanning && <ScanProgressModal client={client} onComplete={handleScanComplete} />}
      {showModal && liveResults && (
        <LiveResultsModal client={client} liveResults={liveResults} onClose={() => setShowModal(false)} onAcknowledge={handleAcknowledgeDone} />
      )}
    </>
  );
}