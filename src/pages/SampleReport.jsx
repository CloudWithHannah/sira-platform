export default function SampleReport() {
  return (
    <div className="page" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="topbar">
        <div className="topbar-title">Sample SIRA Report — Executive Summary</div>
        <button className="btn btn-ghost btn-sm" onClick={() => window.history.back()}>
          ← Back to Landing
        </button>
      </div>
      
      <div style={{ padding: '24px' }}>
        {/* Embed PDF or show styled HTML preview */}
        <iframe 
          src="/sample-report.pdf" 
          width="100%" 
          height="800px"
          style={{ border: '1px solid var(--border)', borderRadius: '8px' }}
        />
      </div>
    </div>
  );
}