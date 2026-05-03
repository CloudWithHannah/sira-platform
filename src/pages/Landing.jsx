import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Themepeeltoggle from '../components/Themepeeltoggle';
import ExpertModal from '../components/ExpertModal';
import SampleReportModal from '../components/SampleReportModal';

export default function Landing({ session }) {
  const navigate = useNavigate();
  const [showExpertModal, setShowExpertModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [terminalLines, setTerminalLines] = useState([]);
  const [critCount, setCritCount] = useState(0);
  const stat312Ref = React.useRef(null);
  const stat70Ref = React.useRef(null);
  const stat24hRef = React.useRef(null);

  React.useEffect(() => {
    // Terminal animation script
    const SCRIPT = [
      { delay: 0,    cls: 'bold', text: 'SIRA Engine · Security Audit in Progress' },
      { delay: 100,  cls: 'dim',  text: '─'.repeat(44) },
      { delay: 220,  cls: 'info', text: '[*] Authenticated to client environment' },
      { delay: 600,  cls: 'ok',   text: '[+] Scanning 3 regions across AWS and Azure' },
      { delay: 950,  cls: 'info', text: '[*] Checking 312 security controls...' },
      { delay: 1800, cls: 'ok',   text: '[+] IAM: Root MFA enabled' },
      { delay: 2200, cls: 'warn', text: '[!] IAM: 3 users without MFA (HIGH)' },
      { delay: 2600, cls: 'err',  text: '[X] S3: Public bucket detected (CRITICAL)' },
      { delay: 3000, cls: 'err',  text: '[X] Storage: Encryption disabled (CRITICAL)' },
      { delay: 3400, cls: 'ok',   text: '[+] Logging active across all regions' },
      { delay: 3800, cls: 'warn', text: '[!] Network: Public SSH access (HIGH)' },
      { delay: 4200, cls: 'ok',   text: '[+] Key rotation enabled' },
      { delay: 4600, cls: 'warn', text: '[!] 14 security alerts unresolved' },
      { delay: 5000, cls: 'dim',  text: '─'.repeat(44) },
      { delay: 5200, cls: 'bold', text: 'Scan complete: 47 issues found' },
      { delay: 5400, cls: 'err',  text: 'Risk Score: 68/100 (HIGH RISK)' },
      { delay: 5600, cls: 'warn', text: 'NDPR Compliance: 4 violations detected' },
    ];

    const runAnimation = () => {
      setTerminalLines([]);
      setCritCount(0);
      
      SCRIPT.forEach(({ delay, cls, text }) => {
        setTimeout(() => {
          setTerminalLines(prev => [...prev, { cls, text }]);
          if (cls === 'err') {
            setCritCount(prev => prev + 1);
          }
        }, delay);
      });

      setTimeout(() => {
        setTerminalLines(prev => [...prev, { cls: 'cursor', text: '' }]);
      }, 5800);
    };

    runAnimation();
    const interval = setInterval(runAnimation, 11000);
    
    return () => clearInterval(interval);
  }, []);

  // Animate counters on mount
  React.useEffect(() => {
    const delay = setTimeout(() => {
      const animateCounter = (ref, target, duration) => {
        if (!ref.current) return;
        const startTime = performance.now();
        const startValue = 0;
        
        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
        
        const animate = (currentTime) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = easeOutCubic(progress);
          const currentValue = Math.floor(startValue + (target - startValue) * eased);
          
          if (ref.current) {
            ref.current.textContent = currentValue;
          }
          
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else if (ref.current) {
            ref.current.textContent = target;
          }
        };
        
        requestAnimationFrame(animate);
      };
      
      animateCounter(stat312Ref, 312, 1200);
      animateCounter(stat70Ref, 70, 1400);
      animateCounter(stat24hRef, 24, 1200);
    }, 500);
    
    return () => clearTimeout(delay);
  }, []);

  return (
    <div className="landing-root" style={{ 
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh'
    }}>
      {/* Navigation */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 56px',
        height: '64px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer' }}
          onClick={() => navigate('/')}>
          {/* Logo mark */}
          <div style={{
            width: '28px',
            height: '28px',
            background: '#6B1515',
            borderRadius: '3px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          
          {/* Brand text */}
          <div>
            <div style={{
              fontFamily: 'var(--display)',
              fontSize: '14px',
              fontWeight: 800,
              letterSpacing: '0.2em',
              color: 'var(--text-1)',
              lineHeight: 1
            }}>
              SIRA
            </div>
            <div style={{
              fontFamily: 'var(--mono)',
              fontSize: '8px',
              color: 'var(--text-3)',
              letterSpacing: '0.12em',
              marginTop: '2px'
            }}>
              Ethnos Cyber
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Themepeeltoggle />
          {session ? (
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/dashboard')}>
              Resume session
            </button>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>
                Sign in
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => setShowExpertModal(true)}>
                Request access
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Main Scrollable Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* Hero Section */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          maxWidth: '1240px',
          margin: '0 auto',
          width: '100%',
          padding: '80px 56px 64px',
          gap: '72px',
          alignItems: 'start',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div className="grid-bg"></div>
          <div className="radial-glow"></div>
          
          {/* Left column */}
          <div style={{ paddingTop: '8px', position: 'relative', zIndex: 1 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px',
              fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: 500,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              color: 'var(--maroon)', marginBottom: '24px'
            }} className="animate-up d1">
              Cloud security assessment
            </div>

            <h1 style={{
              fontFamily: 'var(--sans)', fontSize: 'clamp(42px, 4.5vw, 58px)',
              fontWeight: 300, lineHeight: 1.06, letterSpacing: '-0.03em',
              color: 'var(--text-1)', marginBottom: '22px'
            }} className="animate-up d2">
              Your cloud infrastructure<br/>
              has security gaps.<br/>
              <em style={{
                fontFamily: 'var(--serif)', fontStyle: 'italic',
                fontWeight: 400, color: 'var(--maroon)'
              }}>
                SIRA finds them.
              </em>
            </h1>

            <p style={{
              fontSize: '15px', fontWeight: 400, color: 'var(--text-2)',
              lineHeight: 1.7, maxWidth: '420px', marginBottom: '40px'
            }} className="animate-up d3">
              Automated security audits for AWS and Azure. We scan 312 controls,
              map violations to NDPR and ISO 27001, and deliver a remediation
              roadmap your team can execute in 90 days.
            </p>

            {/* Proof stats */}
            <div style={{
              display: 'flex', gap: 0, border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)', overflow: 'hidden',
              marginBottom: '40px', background: 'var(--surface)'
            }} className="animate-up d4">
              <div style={{ flex: 1, padding: '18px 22px', borderRight: '1px solid var(--border)' }} className="hero-stat-cell">
                <div style={{ fontFamily: 'var(--mono)', fontSize: '26px', fontWeight: 600, lineHeight: 1, color: 'var(--text-1)', marginBottom: '5px' }} className="hero-stat-num" ref={stat312Ref}>312</div>
                <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-3)', letterSpacing: '0.02em' }}>Security controls</div>
              </div>
              <div style={{ flex: 1, padding: '18px 22px', borderRight: '1px solid var(--border)' }} className="hero-stat-cell">
                <div style={{ fontFamily: 'var(--mono)', fontSize: '26px', fontWeight: 600, lineHeight: 1, color: 'var(--amber)', marginBottom: '5px' }} className="hero-stat-num" ref={stat70Ref}>70</div>
                <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-3)', letterSpacing: '0.02em' }}>Audit margin %</div>
              </div>
              <div style={{ flex: 1, padding: '18px 22px', borderRight: '1px solid var(--border)' }} className="hero-stat-cell">
                <div style={{ fontFamily: 'var(--mono)', fontSize: '26px', fontWeight: 600, lineHeight: 1, color: 'var(--text-1)', marginBottom: '5px' }} className="hero-stat-num" ref={stat24hRef}>24</div>
                <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-3)', letterSpacing: '0.02em' }}>Report turnaround h</div>
              </div>
              <div style={{ flex: 1, padding: '18px 22px' }} className="hero-stat-cell">
                <div style={{ fontFamily: 'var(--mono)', fontSize: '26px', fontWeight: 600, lineHeight: 1, color: 'var(--green)', marginBottom: '5px' }} className="hero-stat-num">ISO</div>
                <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-3)', letterSpacing: '0.02em' }}>27001 + NDPR mapped</div>
              </div>
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }} className="animate-up d5">
              <button className="btn btn-primary" onClick={() => setShowReportModal(true)}>
                See a Sample Report
              </button>
              <button className="btn btn-ghost" onClick={() => setShowExpertModal(true)}>
                Speak to an Expert
              </button>
            </div>
          </div>

          {/* Right column - Terminal */}
          <div style={{ position: 'relative', top: '10px', zIndex: 1 }} className="animate-up d3">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '4px',
                  fontFamily: 'var(--mono)', fontSize: '9px', fontWeight: 600,
                  letterSpacing: '0.06em', padding: '2px 8px', borderRadius: 'var(--r-sm)',
                  background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid var(--green-border)'
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)' }}></span>
                  Live
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)' }}>af-south-1</span>
              </div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-3)' }}>SIRA Engine</span>
            </div>

            <div className="terminal-wrap" style={{ position: 'relative' }}>
              <div style={{ background: '#080808', border: '1px solid #1C1C1C', borderRadius: 'var(--r-md)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderBottom: '1px solid #161616', background: '#0C0C0C' }}>
                <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#FF5F57' }}></div>
                <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#FFBD2E' }}></div>
                <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#28C840' }}></div>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: '#3A3835', marginLeft: '8px' }}>Ethnos Cyber · SIRA Engine</span>
              </div>
              <div style={{ padding: '16px', height: '360px', overflowY: 'auto' }}>
                {terminalLines.map((line, i) => (
                  <div key={i} style={{
                    fontFamily: 'var(--mono)', fontSize: '11px', lineHeight: 1.9,
                    whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                    color: line.cls === 'bold' ? '#F0EDE8' : line.cls === 'dim' ? '#333' : line.cls === 'info' ? '#60A5FA' : line.cls === 'ok' ? '#34D399' : line.cls === 'warn' ? '#FBBF24' : line.cls === 'err' ? '#F87171' : '#666',
                    fontWeight: line.cls === 'bold' ? 600 : 400
                  }}>
                    {line.text}
                    {line.cls === 'cursor' && (
                      <span style={{ display: 'inline-block', width: '7px', height: '12px', background: '#34D399', verticalAlign: 'middle', marginLeft: '2px', animation: 'blink 1s infinite' }}></span>
                    )}
                  </div>
                ))}
              </div>
              </div>
              {critCount > 0 && (
                <div className="threat-badge">
                  <span className="threat-badge-dot"></span>
                  {critCount} critical {critCount === 1 ? 'issue' : 'issues'} detected
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Compliance Ticker */}
        <div className="ticker-wrap">
          <div className="ticker-track">
            {['NDPR 2019','ISO 27001:2022','CIS AWS v2.0','CIS Azure v2.0',
              'SOC 2 Type II','PCI-DSS v4.0','NIST CSF 2.0','CBN Framework',
              'NDPR 2019','ISO 27001:2022','CIS AWS v2.0','CIS Azure v2.0',
              'SOC 2 Type II','PCI-DSS v4.0','NIST CSF 2.0','CBN Framework'].map((t,i)=>(
              <span key={i} className={`ticker-item${t.includes('NDPR')||t.includes('CBN')?' accent':''}`}>{t}</span>
            ))}
          </div>
        </div>

        {/* --- NEW: The Business Value Section --- */}
        <section style={{ padding: '80px 56px', background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--sans)', fontSize: '32px', fontWeight: 300, color: 'var(--text-1)', marginBottom: '20px', letterSpacing: '-0.02em' }}>
              Cloud security designed for the boardroom,<br/>built for the engineering team.
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '0' }}>
              Modern Fintechs and Banks in Nigeria cannot afford blind spots. SIRA bridges the gap between raw cloud infrastructure telemetry and strict regulatory requirements like the CBN framework and NDPR. Stop translating spreadsheets for auditors. 
            </p>
          </div>
        </section>

        {/* --- NEW: The Features Grid --- */}
        <section style={{ maxWidth: '1240px', margin: '0 auto', width: '100%', padding: '80px 56px' }}>
          {/* Section heading */}
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px',
              fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: 500,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              color: 'var(--maroon)', marginBottom: '16px'
            }}>
              Platform capabilities
            </div>
            <h2 style={{ fontFamily: 'var(--sans)', fontSize: '32px', fontWeight: 300, color: 'var(--text-1)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              Everything you need to audit,<br/>report, and remediate
            </h2>
          </div>

          <div className="features-grid">
            
            {/* Feature 1 */}
            <div className="feature-card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-sm)', background: 'var(--maroon-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
              </div>
              <div className="feature-card-num">01</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>Agentless Discovery</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 0 }}>
                Connect your AWS or Azure environment in minutes using secure IAM roles. No agents to install, no performance impact on your production workloads.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="feature-card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-sm)', background: 'var(--amber-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              </div>
              <div className="feature-card-num">02</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>Regulatory Intelligence</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 0 }}>
                Every misconfiguration is automatically mapped to specific articles in NDPR, CIS Benchmarks, and ISO 27001 to instantly prove compliance posture.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="feature-card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-sm)', background: 'var(--green-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <div className="feature-card-num">03</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>Actionable Remediation</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 0 }}>
                We don't just find problems. SIRA generates exact AWS CLI commands, Azure Portal steps, and Terraform code snippets to close security gaps instantly.
              </p>
            </div>

          </div>
        </section>

        {/* --- NEW: The Workflow Section --- */}
        <section style={{ maxWidth: '1240px', margin: '0 auto', width: '100%', padding: '0 56px 100px' }}>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '80px' }}>
            <h2 style={{ fontFamily: 'var(--sans)', fontSize: '24px', fontWeight: 500, color: 'var(--text-1)', marginBottom: '40px' }}>
              How the Ethnos SIRA engagement works
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--maroon)', fontWeight: 600, marginBottom: '12px' }}>01. CONNECT</div>
                <h4 style={{ fontSize: '16px', color: 'var(--text-1)', fontWeight: 500, marginBottom: '8px' }}>Grant Read-Only Access</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.5 }}>Provide our platform with a secure, read-only IAM role. We never require write access to your production environment.</p>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--maroon)', fontWeight: 600, marginBottom: '12px' }}>02. ANALYZE</div>
                <h4 style={{ fontSize: '16px', color: 'var(--text-1)', fontWeight: 500, marginBottom: '8px' }}>The SIRA Engine Scans</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.5 }}>Our proprietary engine crawls your architecture, comparing your configuration state against thousands of known vulnerabilities.</p>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--maroon)', fontWeight: 600, marginBottom: '12px' }}>03. REMEDIATE</div>
                <h4 style={{ fontSize: '16px', color: 'var(--text-1)', fontWeight: 500, marginBottom: '8px' }}>Execute the 90-Day Plan</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.5 }}>Receive an executive PDF report for your board and a prioritized, technical roadmap for your engineering team to execute.</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Compliance footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '13px 56px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        maxWidth: '1240px',
        margin: '0 auto',
        width: '100%'
      }}>
        <span style={{
          fontFamily: 'var(--mono)',
          fontSize: '9px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'var(--text-3)',
          whiteSpace: 'nowrap'
        }}>
          Mapped to
        </span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['NDPR 2019', 'ISO 27001:2022', 'CIS AWS v2.0', 'CIS Azure v2.0', 'SOC 2 Type II', 'PCI-DSS v4.0', 'NIST CSF 2.0'].map(tag => (
            <span key={tag} style={{
              fontFamily: 'var(--mono)',
              fontSize: '10px',
              padding: '3px 9px',
              border: '1px solid var(--border)',
              color: 'var(--text-3)',
              borderRadius: 'var(--r-sm)'
            }}>
              {tag}
            </span>
          ))}
        </div>
      </footer>

      {/* Modals */}
      <ExpertModal isOpen={showExpertModal} onClose={() => setShowExpertModal(false)} />
      <SampleReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
    </div>
  );
}