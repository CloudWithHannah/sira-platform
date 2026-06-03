import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Themepeeltoggle from '../components/Themepeeltoggle';
import ExpertModal from '../components/ExpertModal';
import SampleReportModal from '../components/SampleReportModal';

const complianceItems = [
  'NDPR 2019',
  'ISO 27001:2022',
  'CIS AWS Benchmark v2.0',
  'SOC 2 Type II',
  'PCI-DSS v4.0',
  'NIST CSF 2.0',
  'CIS Azure Benchmark',
  'CBN Cloud Policy 2023',
  'NITDA Framework',
  'AWS Well-Architected',
];

const navItems = [
  ['what-cira-checks', 'What CIRA checks'],
  ['methodology', 'Methodology'],
  ['who-its-for', 'Use cases'],
  ['request', 'Request access'],
];

const terminalScript = [
  { delay: 0, cls: 'bold', text: 'Prowler v3.12 - CIRA Engine - Ethnos Cyber' },
  { delay: 120, cls: 'dim', text: '-'.repeat(48) },
  { delay: 250, cls: 'info', text: '[*] Role: arn:aws:iam::847392015684:role/CIRA-ReadOnly' },
  { delay: 680, cls: 'ok', text: '[+] Assume role successful. Session: 3600s' },
  { delay: 980, cls: 'info', text: '[*] Regions: eu-west-1 - us-east-1 - af-south-1' },
  { delay: 1320, cls: 'dim', text: '[.] Loading 312 CIS AWS Benchmark v2.0 controls...' },
  { delay: 1900, cls: 'ok', text: '[+] IAM: Root MFA enforced' },
  { delay: 2300, cls: 'warn', text: '[!] IAM: 3 users have no MFA configured (HIGH)' },
  { delay: 2700, cls: 'err', text: '[X] S3: client-uploads-prod - public ACL enabled (CRITICAL)' },
  { delay: 3100, cls: 'err', text: '[X] S3: audit-archive-2024 - SSE not configured (CRITICAL)' },
  { delay: 3500, cls: 'ok', text: '[+] CloudTrail: enabled in all 3 regions' },
  { delay: 3900, cls: 'warn', text: '[!] EC2: sg-0a1b2c3d - 0.0.0.0/0 on port 22 (HIGH)' },
  { delay: 4300, cls: 'warn', text: '[!] RDS: db-prod-01 snapshot is publicly restorable (HIGH)' },
  { delay: 4700, cls: 'ok', text: '[+] KMS: customer-managed key rotation enabled' },
  { delay: 5100, cls: 'err', text: '[X] Lambda: fn-payment SECRET_KEY exposed in env (CRITICAL)' },
  { delay: 5600, cls: 'ok', text: '[+] VPC: flow logs active on prod-vpc' },
  { delay: 6000, cls: 'warn', text: '[!] GuardDuty: 14 findings unresolved (MEDIUM)' },
  { delay: 6500, cls: 'info', text: '[*] Mapping findings to NDPR, ISO 27001, CIS...' },
  { delay: 7000, cls: 'dim', text: '-'.repeat(48) },
  { delay: 7200, cls: 'bold', text: '312 checks - 47 failed - 265 passed' },
  { delay: 7500, cls: 'err', text: 'Risk Score: 68 / 100 (HIGH) - NDPR violations: 4' },
  { delay: 7800, cls: 'info', text: '[*] Generating report...' },
];

const risks = [
  {
    title: 'Compliance exposure',
    body: 'Regulators want proof that cloud controls exist and work. CIRA turns scattered configuration data into evidence your team can defend.',
    icon: 'shield',
  },
  {
    title: 'Silent misconfiguration',
    body: 'Public storage, broad IAM roles, exposed ports, and weak logging can hide inside a working environment until an audit or incident exposes them.',
    icon: 'cloud',
  },
  {
    title: 'Untested recovery',
    body: 'Recovery targets are often documented but not verified. CIRA checks backup, replication, and failover posture against stated RTO and RPO.',
    icon: 'alert',
  },
];

const threats = [
  ['Data breaches', 'Unauthorised access to customer records, financial data, and PII stored in cloud buckets and databases.'],
  ['Misconfigured IAM', 'Overpermissioned roles and wildcard policies that give more access than any role should ever need.'],
  ['Exposed credentials', 'API keys and secrets embedded in Lambda environment variables, EC2 user data, or repositories.'],
  ['Insecure APIs', 'Unprotected API gateways and functions that can be invoked without authentication from the public internet.'],
  ['Zero-day exposure', 'Unpatched services and weak blast-radius controls that turn vendor issues into business incidents.'],
  ['Insider threats', 'Engineers with excessive permissions who can exfiltrate data or modify infrastructure without detection.'],
];

const services = [
  {
    num: '01 - IAM & Access',
    title: 'Identity & access control',
    desc: 'Every IAM role, policy, user, and group examined for overpermissions, wildcard access, and missing MFA enforcement.',
    points: ['Root account MFA and API key exposure', 'Overpermissioned and admin-equivalent roles', 'Cross-account trust relationships', 'External ID and confused deputy checks'],
  },
  {
    num: '02 - Storage',
    title: 'Data storage security',
    desc: 'S3 buckets, EBS volumes, RDS instances, and DynamoDB tables assessed for encryption, access control, and public exposure.',
    points: ['S3 public access block configuration', 'Encryption at rest and in transit', 'Backup policies and retention periods', 'Database snapshot visibility settings'],
  },
  {
    num: '03 - Networking',
    title: 'Network & perimeter',
    desc: 'VPC architecture, security groups, NACLs, and load balancers reviewed for over-exposure and lateral movement paths.',
    points: ['0.0.0.0/0 ingress rules on sensitive ports', 'VPC peering and transit gateway exposure', 'Public-facing EC2 and RDS instances', 'CloudFront and WAF configuration'],
  },
  {
    num: '04 - Logging & Detection',
    title: 'Visibility & monitoring',
    desc: 'CloudTrail, VPC flow logs, GuardDuty, and Config rules assessed to ensure incidents can be detected and investigated.',
    points: ['CloudTrail coverage across all regions', 'GuardDuty status and unresolved findings', 'Log retention and integrity configuration', 'Alarm and alerting coverage gaps'],
  },
  {
    num: '05 - Compliance Mapping',
    title: 'Regulatory gap analysis',
    desc: 'Every finding cross-referenced against NDPR, ISO 27001, CBN cloud policy, and CIS benchmarks.',
    points: ['NDPR article-level mapping', 'ISO 27001 Annex A control gaps', 'CBN cloud policy adherence', 'CIS Benchmark scoring by service'],
  },
  {
    num: '06 - Disaster Recovery',
    title: 'DR posture testing',
    desc: 'Your RTO and RPO targets tested against backup configuration, replication settings, and failover simulation on non-production resources.',
    points: ['Backup frequency vs stated RPO', 'Cross-region replication validation', 'Failover simulation on non-production', 'Recovery gap report vs documented targets'],
  },
];

const methodology = [
  ['Phase 01', 'Scoping & Access', 'Week 1', 'Define audit scope, provision a read-only scoped IAM role with External ID, confirm obligations, and sign NDA plus rules of engagement.'],
  ['Phase 02', 'Automated Discovery', 'Weeks 1-2', 'Run ScoutSuite, Prowler, CloudMapper, and AWS-native analyzers. Every resource, permission, and network path is mapped.'],
  ['Phase 03', 'Manual Review', 'Weeks 2-3', 'A cloud security engineer validates automated findings, removes false positives, and investigates high-risk exposure in context.'],
  ['Phase 04', 'DR Testing', 'Week 4', 'Review backup configuration, simulate failover on non-production resources, and measure actual RTO/RPO against stated targets.'],
  ['Phase 05', 'Report & Roadmap', 'Weeks 5-6', 'Deliver technical findings, executive compliance summary, and a 90-day remediation roadmap with a live team walkthrough.'],
];

const tiers = [
  {
    label: 'For teams',
    title: 'Fintech & Startups',
    desc: 'You moved fast to ship product. Your cloud estate grew before a dedicated security function could keep up. CIRA gives you a clear view before due diligence, audit, or launch.',
    points: ['Risk-scored findings report', 'NDPR compliance gap summary', '90-day remediation roadmap'],
  },
  {
    label: 'Most relevant',
    title: 'Banks & Financial Services',
    featured: true,
    desc: 'CBN cloud policy and NDPC enforcement are increasing. Your board needs a board-level compliance report. Your security team needs precise remediation. CIRA produces both.',
    points: ['Executive summary for board reporting', 'CBN + NDPR evidence package', 'DR posture testing against RTO/RPO', 'Technical findings with exact remediations'],
  },
  {
    label: 'For enterprise',
    title: 'Healthcare & Regulated',
    desc: 'Healthcare and regulated organisations holding sensitive data need article-level clarity. CIRA maps cloud control gaps directly to the obligations legal and compliance teams must address.',
    points: ['Sensitive data exposure assessment', 'NDPR article-level gap mapping', 'Breach notification readiness review'],
  },
];

const differentiators = [
  ['Human-validated findings', 'Every automated result is reviewed by a cloud security engineer. False positives are removed, context is added, and risk is scored for the environment you actually run.'],
  ['No licensing cost to you', 'CIRA uses ScoutSuite, Prowler, CloudMapper, and AWS-native tooling. There are no per-seat fees or vendor contracts for clients to purchase.'],
  ['Nigerian regulatory context', 'NDPR, CBN cloud policy, and NITDA obligations are built into the methodology so findings are mapped to the controls your regulators will ask about.'],
  ['Read-only. No production impact.', 'Access is provisioned through a scoped IAM role with read-only permissions and an External ID. No infrastructure is modified during assessment.'],
  ['Three deliverables, one engagement', 'A technical report for security teams, an executive summary for leadership, and a 90-day roadmap for remediation owners.'],
  ['Built around your workflow', 'Findings are structured for prioritisation, assignment, and evidence capture inside the CIRA platform after the assessment is complete.'],
];

const trustSignals = [
  ['Ethnos Cyber Limited', 'Local cybersecurity expertise for cloud, compliance, governance, and resilience work across regulated teams.'],
  ['Partner ecosystem', 'Built to sit beside the tools customers already use across cloud, identity, security, and reporting workflows.'],
  ['Cloud-first roadmap', 'Built for today cloud estates and shaped for customers moving toward broader multi-cloud and hybrid operations.'],
  ['Assessment assurance', 'Read-only access, NDA first, scoped permissions, and no production changes during assessment.'],
];

const auditOutcomes = [
  ['Find what matters', 'Misconfigurations are ranked by exposure, data sensitivity, and compliance impact so teams avoid noise.'],
  ['Explain risk clearly', 'Executives get a plain-language summary while engineers get the technical details needed to fix issues.'],
  ['Prove progress', 'Each report creates evidence for remediation owners, audit conversations, and board updates.'],
];

const narrativePanels = [
  ['For security teams', 'Prioritise findings by real exposure, not raw scanner noise.'],
  ['For leadership', 'See cloud risk in clear language with evidence attached.'],
  ['For compliance', 'Map controls to NDPR, ISO 27001, CIS, and audit conversations.'],
];

const footerGroups = [
  ['Product', ['Cloud posture assessment', 'Compliance mapping', 'Risk reports', 'Remediation roadmap']],
  ['Coverage', ['AWS', 'Azure', 'Future CSP support', 'Hybrid cloud roadmap']],
  ['Company', ['Ethnos Cyber Limited', 'GRC services', 'Penetration testing', 'Security advisory']],
  ['Contact', ['ngozihannahopara@gmail.com', '+234 903 451 5909', 'LinkedIn', 'GitHub']],
];

function Icon({ name }) {
  if (name === 'cloud') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 1 0-.1-10A5 5 0 0 0 6 11a4 4 0 0 0-3 4Z" />
      </svg>
    );
  }

  if (name === 'alert') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M12 9v4m0 4h.01M10.3 4 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0Z" />
      </svg>
    );
  }

  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    </svg>
  );
}

export default function Landing({ session }) {
  const navigate = useNavigate();
  const [showExpertModal, setShowExpertModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [terminalLines, setTerminalLines] = useState([]);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('what-cira-checks');
  const terminalRef = useRef(null);
  const tickerItems = useMemo(() => [...complianceItems, ...complianceItems], []);

  useEffect(() => {
    const timers = [];

    const runAnimation = () => {
      setTerminalLines([]);
      terminalScript.forEach((line) => {
        timers.push(setTimeout(() => {
          setTerminalLines((prev) => [...prev, line]);
        }, line.delay));
      });
      timers.push(setTimeout(() => {
        setTerminalLines((prev) => [...prev, { cls: 'cursor', text: '' }]);
      }, 8200));
    };

    runAnimation();
    const interval = setInterval(runAnimation, 13000);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLines]);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const revealEls = document.querySelectorAll('.lp-reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach((el) => revealObserver.observe(el));

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });

    navItems.forEach(([id]) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  return (
    <div className="landing-root lp-root">
      <nav className={`lp-nav${navScrolled ? ' scrolled' : ''}${mobileMenuOpen ? ' menu-open' : ''}`} aria-label="CIRA main navigation">
        <button className="lp-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="CIRA home">
          <span className="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span>
            <span className="brand-name">CIRA</span>
            <span className="brand-co">Ethnos Cyber</span>
          </span>
        </button>

        <div className="lp-nav-links">
          {navItems.map(([id, label]) => (
            <button className={activeSection === id ? 'active' : ''} onClick={() => scrollTo(id)} key={id}>{label}</button>
          ))}
        </div>

        <div className="lp-nav-right">
          <Themepeeltoggle />
          {session ? (
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/dashboard')}>Resume session</button>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>Sign in</button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/request-access')}>Request access</button>
            </>
          )}
          <button
            className="lp-menu-toggle"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        <div className="lp-mobile-panel">
          {navItems.map(([id, label]) => (
            <button className={activeSection === id ? 'active' : ''} onClick={() => scrollTo(id)} key={id}>{label}</button>
          ))}
          <div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>Sign in</button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/request-access')}>Request access</button>
          </div>
        </div>
      </nav>

      <div className="lp-ticker-wrap" aria-label="Compliance frameworks covered by CIRA">
        <div className="lp-ticker-track">
          {tickerItems.map((item, index) => (
            <span className="lp-ticker-item" key={`${item}-${index}`}>
              <span className="lp-ticker-dot" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <main>
        <section className="lp-hero" aria-label="CIRA hero">
          <div className="lp-hero-left lp-reveal">
            <div className="lp-overline"><span />Cloud infrastructure risk assessment</div>
            <h1 className="lp-hero-title">
              Understand your cloud risk before it becomes a headline.
            </h1>
            <p className="lp-hero-copy">
              CIRA is Ethnos Cyber's cloud posture assessment platform for fintechs and regulated teams. It helps organisations identify security gaps, strengthen compliance posture, and understand cloud risk through clear, evidence-driven insights.
            </p>

            <div className="lp-proof" aria-label="CIRA proof points">
              <div><strong>312</strong><span>Security controls checked</span></div>
              <div><strong className="amber">Risk</strong><span>Scored by business impact</span></div>
              <div><strong className="green">5</strong><span>Phase methodology</span></div>
              <div><strong>NDPR</strong><span>+ ISO 27001 mapped</span></div>
            </div>

          <div className="lp-cta-row">
            <button className="btn btn-primary lp-btn-lg" onClick={() => navigate('/request-access')}>Request your assessment</button>
            <button className="btn btn-ghost" onClick={() => scrollTo('what-cira-checks')}>See what we audit</button>
          </div>
          </div>

          <div className="lp-terminal-col lp-reveal delay-2" aria-label="Live scan output example">
            <div className="lp-terminal-eyebrow">
              <div>
                <span className="lp-live-badge"><span />Live scan</span>
                <span>prowler.sh - af-south-1</span>
              </div>
              <span>CIRA Engine</span>
            </div>
            <div className="lp-terminal">
              <div className="lp-terminal-bar" aria-hidden="true">
                <span className="red" />
                <span className="amber" />
                <span className="green" />
                <strong>Ethnos Cyber - CIRA Engine</strong>
              </div>
              <div className="lp-terminal-body" ref={terminalRef} role="log" aria-live="polite">
                {terminalLines.map((line, index) => (
                  <div className={`lp-terminal-line ${line.cls}`} key={`${line.text}-${index}`}>
                    {line.text}
                    {line.cls === 'cursor' && <span className="lp-cursor" />}
                  </div>
                ))}
              </div>
            </div>
            <div className="lp-hero-card" aria-hidden="true">
              <span>Validated finding</span>
              <strong>Public storage exposure</strong>
              <small>Mapped to NDPR, ISO 27001, CIS AWS</small>
            </div>
          </div>
        </section>

        <section className="lp-trust-strip lp-reveal" aria-label="Ethnos Cyber trust indicators">
          <div className="lp-trust-intro">
            <video
              className="lp-trust-video"
              src="https://videos.pexels.com/video-files/5028622/5028622-hd_1920_1080_25fps.mp4"
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
            />
            <span>Trust model</span>
            <h2>Designed for teams that need confidence before they grant cloud access.</h2>
          </div>
          <div className="lp-trust-cards">
            {trustSignals.map(([title, body]) => (
              <article key={title}>
                <strong>{title}</strong>
                <span>{body}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-section lp-problem-section" aria-labelledby="problem-heading">
          <div className="lp-section-label">The risk landscape</div>
          <h2 className="lp-section-title" id="problem-heading">
            Nigerian teams moved to cloud fast. <em>Control evidence did not always keep up.</em>
          </h2>
          <p className="lp-section-copy">
            CIRA makes the invisible parts of cloud security easier to see, explain, and fix. The page speaks to technical teams and non-technical decision makers with the same clarity.
          </p>

          <div className="lp-risk-grid lp-reveal">
            {risks.map((risk) => (
              <article className="lp-risk-card" key={risk.title}>
                <div className="lp-risk-icon" aria-hidden="true"><Icon name={risk.icon} /></div>
                <h3>{risk.title}</h3>
                <p>{risk.body}</p>
              </article>
            ))}
          </div>

          <div className="lp-outcome-panel lp-reveal delay-2">
            {auditOutcomes.map(([title, body]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>

          <div className="lp-human-panel lp-reveal delay-2">
            <div className="lp-human-media" aria-hidden="true">
              <img
                src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt=""
                loading="lazy"
              />
            </div>
            <div className="lp-human-copy">
              <span>From finding to decision</span>
              <h3>Built for the people who have to explain cloud risk.</h3>
              <p>CIRA turns technical evidence into a calmer conversation between engineers, compliance owners, executives, and auditors.</p>
              <button className="btn btn-ghost" onClick={() => scrollTo('methodology')}>Review methodology</button>
            </div>
            <div className="lp-human-points">
              {narrativePanels.map(([title, body]) => (
                <article key={title}>
                  <strong>{title}</strong>
                  <span>{body}</span>
                </article>
              ))}
            </div>
          </div>

          <div className="lp-threat-grid lp-reveal delay-3" aria-label="Common cloud security threats">
            {threats.map(([title, desc], index) => (
              <article className="lp-threat-item" key={title}>
                <strong>{String(index + 1).padStart(2, '0')}</strong>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-section lp-band" id="what-cira-checks" aria-labelledby="services-heading">
          <div className="lp-section-label">What CIRA audits</div>
          <h2 className="lp-section-title" id="services-heading">Six domains.<br /><em>Complete coverage.</em></h2>
          <p className="lp-section-copy">CIRA combines open-source tooling, cloud-native analyzers, and manual engineer review to audit every layer of your cloud environment.</p>

          <div className="lp-service-grid lp-reveal">
            {services.map((service) => (
              <article className="lp-service-card" key={service.num}>
                <span>{service.num}</span>
                <h3>{service.title}</h3>
                <p>{service.desc}</p>
                <ul>
                  {service.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <div className="lp-section-action lp-reveal">
            <button className="btn btn-ghost" onClick={() => scrollTo('methodology')}>Review methodology</button>
          </div>
        </section>

        <section className="lp-section" id="methodology" aria-labelledby="method-heading">
          <div className="lp-section-label">How we work</div>
          <h2 className="lp-section-title" id="method-heading">Five phases.<br /><em>No guesswork.</em></h2>
          <p className="lp-section-copy">The CIRA methodology is a structured engagement: scoping, automated discovery, human validation, disaster recovery testing, and a report walkthrough with your team.</p>

          <div className="lp-method-grid lp-reveal">
            {methodology.map(([phase, title, weeks, desc]) => (
              <article className="lp-method-card" key={phase}>
                <span>{phase}</span>
                <h3>{title}</h3>
                <strong>{weeks}</strong>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <div className="lp-section-action lp-reveal">
            <button className="btn btn-ghost" onClick={() => scrollTo('who-its-for')}>Explore use cases</button>
          </div>
        </section>

        <section className="lp-section lp-band" id="who-its-for" aria-labelledby="tiers-heading">
          <div className="lp-section-label">Who this serves</div>
          <h2 className="lp-section-title" id="tiers-heading">Built for organisations where <em>cloud risk is real.</em></h2>
          <p className="lp-section-copy">CIRA is designed for Nigerian fintechs, banks, insurers, and healthcare organisations that hold customer data in the cloud and face scrutiny from CBN, NITDA, and NDPC.</p>

          <div className="lp-tier-grid lp-reveal">
            {tiers.map((tier) => (
              <article className={`lp-tier-card${tier.featured ? ' featured' : ''}`} key={tier.title}>
                <span>{tier.label}</span>
                <h3>{tier.title}</h3>
                <p>{tier.desc}</p>
                <div>
                  {tier.points.map((point) => <small key={point}>{point}</small>)}
                </div>
              </article>
            ))}
          </div>
          <div className="lp-section-action lp-reveal">
            <button className="btn btn-ghost" onClick={() => scrollTo('request')}>Understand your exposure</button>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="why-heading">
          <div className="lp-section-label">Why CIRA</div>
          <h2 className="lp-section-title" id="why-heading">Why organisations choose <em>Ethnos Cyber.</em></h2>
          <div className="lp-why-grid lp-reveal">
            {differentiators.map(([title, body]) => (
              <article className="lp-why-card" key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <div className="lp-section-action lp-reveal">
            <button className="btn btn-ghost" onClick={() => setShowReportModal(true)}>Explore reporting workflow</button>
          </div>
        </section>

        <section className="lp-request" id="request" aria-labelledby="request-heading">
          <div className="lp-request-inner">
            <div>
              <div className="lp-section-label">Request your assessment</div>
              <h2 className="lp-section-title" id="request-heading">Your environment has an answer.<br /><em>Let us find it.</em></h2>
              <p className="lp-section-copy">Tell us about your cloud environment. Ethnos Cyber will scope the engagement, confirm access requirements, and explain what your team receives before assessment begins.</p>
              <div className="lp-request-badges">
                {['NDPR mapped', 'ISO 27001:2022', 'Read-only access', 'NDA signed first', 'No production impact'].map((badge) => <span key={badge}>{badge}</span>)}
              </div>
            </div>

            <form className="lp-access-form" onSubmit={(event) => { event.preventDefault(); navigate('/request-access'); }}>
              <h3>Request your CIRA assessment</h3>
              <p>We will respond to scope your engagement.</p>
              <div className="lp-form-row">
                <label>First name<input type="text" placeholder="e.g. Amaka" autoComplete="given-name" /></label>
                <label>Last name<input type="text" placeholder="e.g. Okonkwo" autoComplete="family-name" /></label>
              </div>
              <label>Business email<input type="email" placeholder="you@yourcompany.com" autoComplete="email" /></label>
              <div className="lp-form-row">
                <label>Organisation<input type="text" placeholder="e.g. Fidelity Bank" autoComplete="organization" /></label>
                <label>Your role<input type="text" placeholder="e.g. CISO, CTO, IT Director" /></label>
              </div>
              <label>Cloud provider
                <select defaultValue="">
                  <option value="" disabled>Select provider</option>
                  <option>AWS</option>
                  <option>Azure</option>
                  <option>AWS + Azure</option>
                  <option>Google Cloud Platform</option>
                  <option>Not sure / other</option>
                </select>
              </label>
              <label>What is driving this assessment?
                <textarea rows="3" placeholder="e.g. Upcoming CBN audit, board request, post-incident review" />
              </label>
              <button className="btn btn-primary lp-btn-lg" type="submit">Request assessment</button>
              <small>Submitting here routes into the existing CIRA access request workflow.</small>
            </form>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-footer-top">
          <button className="lp-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="CIRA home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4.5h12M2 8h7.5M2 11.5h12" stroke="#F0EDE8" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <span>
              <span className="brand-name">CIRA</span>
              <span className="brand-co">Ethnos Cyber</span>
            </span>
          </button>
          <p>Cloud Infrastructure Risk Assessment for fintechs, regulated companies, and cloud-first teams that need clear posture evidence.</p>
        </div>
        <div className="lp-footer-grid">
          {footerGroups.map(([title, links]) => (
            <div className="lp-footer-col" key={title}>
              <h3>{title}</h3>
              {links.map((link) => <span key={link}>{link}</span>)}
            </div>
          ))}
        </div>
        <div className="lp-footer-bottom">
          <span>Ethnos Cyber Limited 2026. CIRA is a proposed service offering.</span>
          <div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowReportModal(true)}>View sample report</button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowExpertModal(true)}>Speak to an expert</button>
          </div>
        </div>
      </footer>

      <ExpertModal isOpen={showExpertModal} onClose={() => setShowExpertModal(false)} />
      <SampleReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
    </div>
  );
}
