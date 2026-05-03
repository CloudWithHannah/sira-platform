import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import OnboardClientModal from '../components/OnboardClientModal';

export default function Clients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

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
      alert('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         client.contact_email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || client.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'var(--green)';
      case 'pending_setup': return 'var(--amber)';
      case 'inactive': return 'var(--text-dim)';
      default: return 'var(--text-sec)';
    }
  };

  const getProviderLabel = (provider) => {
    return provider.toUpperCase();
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8-4h6m-3-3v6" />
          </svg>
          Clients
        </div>
        <div className="topbar-right">
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => setShowOnboardModal(true)}
          >
            + Onboard Client
          </button>
        </div>
      </div>

      <div className="page">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          {/* Search and Filter */}
          <div style={{ 
            display: 'flex', 
            gap: '12px', 
            marginBottom: '20px',
            alignItems: 'center'
          }}>
            <input
              type="text"
              className="input"
              placeholder="Search clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, maxWidth: '400px' }}
            />
            <select
              className="input"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ width: 'auto', padding: '8px 12px' }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending_setup">Pending Setup</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Clients Table */}
          <div className="panel">
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-sec)' }}>
                Loading clients...
              </div>
            ) : filteredClients.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-sec)', marginBottom: '16px' }}>
                  {searchQuery || filterStatus !== 'all' ? 'No clients match your search' : 'No clients yet'}
                </p>
                {!searchQuery && filterStatus === 'all' && (
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowOnboardModal(true)}
                  >
                    Onboard Your First Client
                  </button>
                )}
              </div>
            ) : (
              <table className="sira-table">
                <thead>
                  <tr>
                    <th>Client Name</th>
                    <th>Provider</th>
                    <th>Contact Email</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map(client => (
                    <tr key={client.id}>
                      <td className="pri">{client.client_name}</td>
                      <td>
                        <span style={{
                          fontFamily: 'var(--mono)',
                          fontSize: '10px',
                          padding: '3px 8px',
                          background: 'var(--surface-2)',
                          border: '1px solid var(--border)',
                          borderRadius: '2px',
                          color: 'var(--text-pri)'
                        }}>
                          {getProviderLabel(client.cloud_provider)}
                        </span>
                      </td>
                      <td className="mono" style={{ fontSize: '11px', color: 'var(--text-sec)' }}>
                        {client.contact_email}
                      </td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span 
                            className="dot" 
                            style={{ background: getStatusColor(client.status) }}
                          />
                          <span style={{ 
                            fontFamily: 'var(--sans)', 
                            fontSize: '12px', 
                            color: 'var(--text-sec)',
                            textTransform: 'capitalize'
                          }}>
                            {client.status.replace('_', ' ')}
                          </span>
                        </span>
                      </td>
                      <td className="mono" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                        {new Date(client.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate(`/clients/${client.id}`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <OnboardClientModal 
        isOpen={showOnboardModal} 
        onClose={() => {
          setShowOnboardModal(false);
          fetchClients(); // Refresh list after onboarding
        }} 
      />
    </>
  );
}