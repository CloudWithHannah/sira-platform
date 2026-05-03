import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ClientContextBar from '../components/ClientContextBar';
import ClientSidebar from '../components/ClientSidebar';
import ClientOverview    from '../components/client/ClientOverview';
import ClientScanRuns    from '../components/client/ClientScanRuns';
import ClientFindings    from '../components/client/ClientFindings';
import ClientRoadmap     from '../components/client/ClientRoadmap';
import ClientDRTesting   from '../components/client/ClientDRTesting';
import ClientReports     from '../components/client/ClientReport';
import ClientTeam        from '../components/client/ClientTeam';
import ClientActivityLog from '../components/client/ClientActivityLog';
import DeleteClientModal  from '../components/DeleteClientModal';
import EditClientModal    from '../components/EditClientModal';
import AddCredentialsModal from '../components/AddCredentialsModal';

export default function ClientWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState('overview');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);

  useEffect(() => {
    fetchClient();
  }, [id]);

  const fetchClient = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients').select('*').eq('id', id).single();
      if (error) throw error;
      setClient(data);
    } catch (error) {
      console.error('Error fetching client:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="workspace-loading">
        <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--text-3)' }}>
          Loading workspace…
        </span>
      </div>
    );
  }

  if (!client) return null;

  const renderPage = () => {
    switch (activePage) {
      case 'overview':  return <ClientOverview    client={client} onAddCredentials={() => setShowCredentialsModal(true)} onClientUpdated={fetchClient} />;
      case 'scans':     return <ClientScanRuns    client={client} />;
      case 'findings':  return <ClientFindings    client={client} />;
      case 'roadmap':   return <ClientRoadmap     client={client} />;
      case 'dr':        return <ClientDRTesting   client={client} />;
      case 'reports':   return <ClientReports     client={client} />;
      case 'team':      return <ClientTeam        client={client} />;
      case 'logs':      return <ClientActivityLog client={client} />;
      default:          return <ClientOverview    client={client} onAddCredentials={() => setShowCredentialsModal(true)} onClientUpdated={fetchClient} />;
    }
  };

  return (
    <div className="workspace-screen">
      <ClientContextBar
        client={client}
        onEdit={() => setShowEditModal(true)}
        onDelete={() => setShowDeleteModal(true)}
      />

      <div className="workspace-shell">
        <ClientSidebar
          client={client}
          activePage={activePage}
          onNavigate={setActivePage}
        />
        <main className="workspace-main">
          {renderPage()}
        </main>
      </div>

      <DeleteClientModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        client={client}
      />

      <EditClientModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        client={client}
        onSaved={fetchClient}
      />

      <AddCredentialsModal
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
        client={client}
        onSaved={fetchClient}
      />
    </div>
  );
}