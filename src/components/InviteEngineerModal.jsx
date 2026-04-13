import React, { useState } from 'react';

export default function InviteEngineerModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Cloud Engineer',
  });
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Send invite API call
    console.log('Inviting engineer:', formData);
    alert(`Invite sent to ${formData.email}`);
    onClose();
    setFormData({ name: '', email: '', role: 'Cloud Engineer' });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd">
          <h2 className="modal-title">Invite Engineer</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Full Name</label>
              <input
                type="text"
                className="input"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input mono"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="engineer@ethnoscyber.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Role</label>
              <select
                className="select"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option>Cloud Engineer</option>
                <option>Cloud Security Engineer</option>
                <option>Penetration Tester</option>
                <option>Compliance Analyst</option>
                <option>Admin</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Send Invite
              </button>
              <button type="button" onClick={onClose} className="btn btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}