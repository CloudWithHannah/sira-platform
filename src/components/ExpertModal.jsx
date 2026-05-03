import React, { useState } from 'react';

export default function ExpertModal({ isOpen, onClose }) {
  const [selectedOption, setSelectedOption] = useState(null);

  if (!isOpen) return null;

  const options = [
    {
      id: 'demo',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
          <polygon points="10 8 16 11 10 14 10 8" fill="currentColor"/>
        </svg>
      ),
      title: 'Schedule a Demo',
      description: 'See SIRA in action with a personalized walkthrough of your AWS or Azure environment.',
      action: 'Book Demo'
    },
    {
      id: 'pricing',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      ),
      title: 'Get Pricing',
      description: 'Receive a custom quote based on your cloud footprint and compliance requirements.',
      action: 'Request Quote'
    },
    {
      id: 'support',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      ),
      title: 'Talk to Support',
      description: 'Have questions? Our security engineers are here to help.',
      action: 'Contact Support'
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <div className="modal-hd">
          <h2 className="modal-title">How can we help you?</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <p style={{ 
            fontSize: '14px', 
            color: 'var(--text-2)', 
            marginBottom: '24px',
            lineHeight: 1.6
          }}>
            Choose an option below and one of our cloud security experts will get back to you within 24 hours.
          </p>

          <div style={{ display: 'grid', gap: '12px' }}>
            {options.map(option => (
              <div
                key={option.id}
                onClick={() => setSelectedOption(option.id)}
                style={{
                  padding: '20px',
                  border: `2px solid ${selectedOption === option.id ? 'var(--maroon)' : 'var(--border)'}`,
                  borderRadius: 'var(--r-md)',
                  cursor: 'pointer',
                  background: selectedOption === option.id ? 'var(--maroon-subtle)' : 'var(--surface)',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--r-md)',
                    background: selectedOption === option.id ? 'var(--maroon)' : 'var(--surface-2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: selectedOption === option.id ? '#F0EDE8' : 'var(--text-2)',
                    flexShrink: 0,
                    transition: 'all 0.2s ease'
                  }}>
                    {option.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      fontSize: '16px', 
                      fontWeight: 600, 
                      color: 'var(--text-1)', 
                      marginBottom: '6px' 
                    }}>
                      {option.title}
                    </h3>
                    <p style={{ 
                      fontSize: '13px', 
                      color: 'var(--text-2)', 
                      lineHeight: 1.5 
                    }}>
                      {option.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedOption && (
            <div style={{ marginTop: '24px' }}>
              <div className="form-group">
                <label className="label">Your Work Email</label>
                <input 
                  type="email" 
                  className="input" 
                  placeholder="you@company.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Company Name</label>
                <input 
                  type="text" 
                  className="input" 
                  placeholder="Acme Corporation"
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Cloud Provider</label>
                <select className="input">
                  <option value="">Select...</option>
                  <option value="aws">AWS</option>
                  <option value="azure">Azure</option>
                  <option value="both">Both AWS and Azure</option>
                </select>
              </div>

              <button 
                className="btn btn-primary" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
                onClick={() => {
                  alert('Thank you! Our team will contact you within 24 hours.');
                  onClose();
                }}
              >
                {options.find(o => o.id === selectedOption)?.action}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}