import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggleAnimated from '../components/ThemeToggleAnimated';

const PROWLER_SCRIPT = [
  { delay: 0,    cls: 'bold', text: 'Prowler v3.12.0 | Ethnos SIRA Engine' },
  { delay: 120,  cls: 'dim',  text: '─'.repeat(52) },
  { delay: 240,  cls: 'info', text: '[*] Assuming role: arn:aws:iam::847392015684:role/SIRARole' },
  { delay: 700,  cls: 'ok',   text: '[+] Credentials valid. Session expires: 3600s' },
  { delay: 1000, cls: 'info', text: '[*] Starting scan: eu-west-1, us-east-1, af-south-1' },
  { delay: 1400, cls: 'dim',  text: '[.] Loading check library: 312 controls' },
  { delay: 2000, cls: 'info', text: '[*] CIS AWS Foundations Benchmark v2.0' },
  { delay: 2400, cls: 'ok',   text: '[+] IAM: Root MFA enabled' },
  { delay: 2700, cls: 'warn', text: '[!] IAM: 3 users with no MFA (HIGH)' },
  { delay: 3100, cls: 'err',  text: '[X] S3: Public bucket - client-uploads-prod (CRITICAL)' },
  { delay: 3500, cls: 'err',  text: '[X] S3: Encryption disabled - audit-archive-2024 (CRITICAL)' },
  { delay: 3900, cls: 'ok',   text: '[+] CloudTrail: Logging enabled all regions' },
  { delay: 4300, cls: 'warn', text: '[!] EC2: Security group allows 0.0.0.0/0 on port 22 (HIGH)' },
  { delay: 4700, cls: 'warn', text: '[!] RDS: Snapshot public access (HIGH)' },
  { delay: 5100, cls: 'ok',   text: '[+] KMS: CMK rotation enabled' },
  { delay: 5500, cls: 'err',  text: '[X] Lambda: Environment variable SECRET_KEY exposed (CRITICAL)' },
  { delay: 5900, cls: 'info', text: '[*] Running Prowler: SOC2 controls...' },
  { delay: 6400, cls: 'ok',   text: '[+] VPC: Flow logs active' },
  { delay: 6800, cls: 'warn', text: '[!] GuardDuty: 14 unresolved findings' },
  { delay: 7200, cls: 'dim',  text: '─'.repeat(52) },
  { delay: 7400, cls: 'bold', text: 'Scan complete: 312 checks | 47 failed | 265 passed' },
  { delay: 7600, cls: 'err',  text: 'Risk Score: 68/100 (HIGH) | NDPR: 4 violations' },
];

export default function Landing({ session }) {
  const navigate = useNavigate();
  const [lines, setLines] = useState([]);
  const [cursor, setCursor] = useState(true);
  const bodyRef = useRef(null);
  const userEmail = session?.user?.email;

  useEffect(() => {
    const timers = PROWLER_SCRIPT.map(({ delay, cls, text }) =>
      setTimeout(() => {
        setLines(prev => [...prev, { cls, text }]);
        if (bodyRef.current) {
          bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
      }, delay)
    );
    const cursorTimer = setInterval(() => setCursor(c => !c), 530);
    return () => { timers.forEach(clearTimeout); clearInterval(cursorTimer); };
  }, []);

  return (
    <div className="landing" aria-label="SIRA Landing">
      <style>{`
        .landing {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          flex-direction: column;
        }
        .landing-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 48px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .l-logo {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .l-logo-name {
          font-family: var(--mono);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: var(--text-pri);
        }
        .l-logo-co {
          font-family: var(--mono);
          font-size: 9px;
          color: var(--text-dim);
          letter-spacing: 0.1em;
        }
        .l-nav-links {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .hero {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          max-width: 1260px;
          margin: 0 auto;
          width: 100%;
          padding: 64px 48px;
          gap: 0;
          align-items: center;
        }
        .hero-left {
          padding-right: 60px;
          border-right: 1px solid var(--border);
        }
        .eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--mono);
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--red);
          margin-bottom: 22px;
        }
        .eyebrow::before {
          content: '';
          display: block;
          width: 20px;
          height: 1px;
          background: var(--red);
        }
        .headline {
          font-family: var(--sans);
          font-size: 58px;
          font-weight: 800;
          line-height: 1.0;
          letter-spacing: -0.03em;
          color: var(--text-pri);
          margin-bottom: 6px;
        }
        .headline em {
          color: var(--maroon);
          font-style: normal;
        }
        .tagline {
          font-family: var(--mono);
          font-size: 12px;
          color: var(--text-sec);
          letter-spacing: 0.06em;
          margin-bottom: 36px;
        }
        .stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          background: var(--border);
          border: 1px solid var(--border);
          margin-bottom: 36px;
        }
        .stat-cell {
          background: var(--surface);
          padding: 18px 20px;
        }
        .stat-val {
          font-family: var(--mono);
          font-size: 26px;
          font-weight: 700;
          color: var(--text-pri);
          line-height: 1;
          margin-bottom: 5px;
        }
        .stat-val.red   { color: var(--red); }
        .stat-val.amber { color: var(--amber); }
        .stat-lbl {
          font-family: var(--mono);
          font-size: 9px;
          letter-spacing: 0.1em;
          color: var(--text-sec);
        }
        .cta-row { display: flex; gap: 10px; flex-wrap: wrap; }

        /* terminal */
        .terminal-wrap { padding-left: 60px; }
        .terminal {
          background: #080808;
          border: 1px solid var(--border);
          border-radius: 3px;
          overflow: hidden;
          box-shadow: 0 0 60px var(--maroon-glow);
        }
        .term-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 9px 12px;
          border-bottom: 1px solid var(--border);
          background: #111;
        }
        .term-dot { width: 9px; height: 9px; border-radius: 50%; }
        .term-ttl {
          font-family: var(--mono);
          font-size: 10px;
          color: var(--text-dim);
          margin-left: 8px;
          flex: 1;
        }
        .term-body {
          padding: 14px;
          height: 380px;
          overflow-y: auto;
        }
        .l-nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hero-cta {
          margin-top: 24px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
        }
        .session-note {
          margin-top: 18px;
          font-family: var(--mono);
          font-size: 11px;
          color: var(--text-dim);
        }
        .t-line {
          font-family: var(--mono);
          font-size: 11px;
          line-height: 1.9;
          white-space: pre-wrap;
          word-break: break-all;
        }
        .t-line.bold { color: var(--text-pri); font-weight: 700; }
        .t-line.dim  { color: var(--text-dim); }
        .t-line.info { color: #60A5FA; }
        .t-line.ok   { color: var(--green); }
        .t-line.warn { color: var(--amber); }
        .t-line.err  { color: var(--red); }
        .t-cursor {
          display: inline-block;
          width: 7px; height: 13px;
          background: var(--green);
          vertical-align: middle;
          margin-left: 2px;
          transition: opacity 0.1s;
        }

        /* compliance strip */
        .compliance-strip {
          border-top: 1px solid var(--border);
          padding: 16px 48px;
          display: flex;
          align-items: center;
          gap: 32px;
          max-width: 1260px;
          margin: 0 auto;
          width: 100%;
        }
        .compliance-label {
          font-family: var(--mono);
          font-size: 9px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--text-dim);
          flex-shrink: 0;
        }
        .compliance-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .compliance-tag {
          font-family: var(--mono);
          font-size: 10px;
          padding: 4px 10px;
          border: 1px solid var(--border);
          color: var(--text-sec);
          border-radius: 2px;
        }
      `}</style>

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="l-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" fill="#5D1212" rx="2" />
            <path d="M4 7h16M4 12h10M4 17h16" stroke="#F0EDE8" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <div>
            <div className="l-logo-name">SIRA</div>
            <div className="l-logo-co">Ethnos Cyber</div>
          </div>
        </div>
        <div className="l-nav-right">
          <ThemeToggleAnimated />
          {session ? (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
                Resume session
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/dashboard')}>
                Go to dashboard
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>
                Sign In
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/request-access')}>
                Request Access
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-left">
          <div className="eyebrow">Cloud Misconfiguration Detection</div>

          <h1 className="headline">
            Assess.<br />
            Score.<br />
            <em>Fix.</em>
          </h1>

          <p className="tagline">
            Automated AWS security audits. 70% margin.<br />
            NDPR / ISO 27001 compliance in 24 hours.
          </p>

          <div className="stats">
            <div className="stat-cell">
              <div className="stat-val red">312</div>
              <div className="stat-lbl">Security Controls Checked</div>
            </div>
            <div className="stat-cell">
              <div className="stat-val amber">70%</div>
              <div className="stat-lbl">Audit Margin Delivered</div>
            </div>
            <div className="stat-cell">
              <div className="stat-val">24h</div>
              <div className="stat-lbl">Report Turnaround</div>
            </div>
            <div className="stat-cell">
              <div className="stat-val">ISO</div>
              <div className="stat-lbl">27001 + NDPR Mapped</div>
            </div>
          </div>

          <div className="cta-row">
            <button className="btn btn-primary" onClick={() => navigate(session ? '/dashboard' : '/login')}>
              {session ? 'Continue to your session' : 'Launch Platform'}
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/discovery')}>
              View Sample Report
            </button>
          </div>
          {session && (
            <div className="session-note">
              Signed in as {userEmail}. You can stay on the homepage and return to your session anytime.
            </div>
          )}
        </div>

        {/* Terminal */}
        <div className="terminal-wrap">
          <div className="terminal" aria-label="Live Prowler scan output">
            <div className="term-bar">
              <div className="term-dot" style={{ background: '#FF5F57' }} />
              <div className="term-dot" style={{ background: '#FFBD2E' }} />
              <div className="term-dot" style={{ background: '#28C840' }} />
              <span className="term-ttl">prowler.sh — SIRA Engine — af-south-1</span>
              <span className="badge badge-live">
                <span className="dot dot-green" />
                LIVE
              </span>
            </div>
            <div className="term-body" ref={bodyRef}>
              {lines.map((l, i) => (
                <div key={i} className={`t-line ${l.cls}`}>{l.text}</div>
              ))}
              <div className="t-line ok">
                <span style={{ opacity: cursor ? 1 : 0 }} className="t-cursor" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance strip */}
      <div className="compliance-strip">
        <span className="compliance-label">Mapped to:</span>
        <div className="compliance-tags">
          {['NDPR 2019', 'ISO 27001:2022', 'CIS AWS v2.0', 'SOC 2 Type II', 'PCI-DSS v4.0', 'NIST CSF 2.0'].map(t => (
            <span key={t} className="compliance-tag">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
