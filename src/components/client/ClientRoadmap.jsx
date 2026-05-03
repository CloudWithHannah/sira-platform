import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const COLUMNS = [
  { id: '0-30',  label: '0 – 30 days',  stripe: 'var(--red)',   description: 'Critical & immediate' },
  { id: '31-60', label: '31 – 60 days', stripe: 'var(--amber)', description: 'High priority items' },
  { id: '61-90', label: '61 – 90 days', stripe: 'var(--blue)',  description: 'Medium & long-term' },
];

export default function ClientRoadmap({ client }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, [client.id]);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('roadmap_items')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: true });
    setItems(data || []);
    setLoading(false);
  };

  const shortName = client.client_name?.split(' ')[0] || 'Client';
  const getColItems = (colId) => items.filter(i => i.timeline === colId);

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-crumb">
            <span>{shortName}</span>
            <span className="topbar-crumb-sep">/</span>
            <span className="topbar-crumb-active">Roadmap</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost btn-sm">Export roadmap</button>
        </div>
      </div>

      <div className="page">
        <div style={{ marginBottom: '16px', fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.6 }}>
          90-day remediation plan for{' '}
          <strong style={{ color: 'var(--text-1)' }}>{client.client_name}</strong>.
          Each card is linked to a specific finding and assignable to a team member.
        </div>

        {!loading && items.length === 0 ? (
          <div className="panel">
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
                </svg>
              </div>
              <div className="empty-title">No roadmap items yet</div>
              <div className="empty-desc">Roadmap items are generated after findings are reviewed and prioritised.</div>
            </div>
          </div>
        ) : (
          <div className="kanban">
            {COLUMNS.map(col => {
              const colItems = getColItems(col.id);
              return (
                <div key={col.id} className="kb-col">
                  <div className="kb-col-stripe" style={{ background: col.stripe }} />
                  <div className="kb-hd">
                    <span className="kb-title">{col.label}</span>
                    <span className="kb-count">{colItems.length}</span>
                  </div>
                  <div className="kb-body">
                    {colItems.length === 0 && (
                      <div style={{ padding: '16px', textAlign: 'center', fontSize: '11px', color: 'var(--text-3)' }}>
                        No items
                      </div>
                    )}
                    {colItems.map(item => (
                      <div key={item.id} className="kb-card">
                        <div className="kb-card-title">{item.title}</div>
                        <div className="kb-card-meta">
                          <span className={`sev sev-${item.severity || 'MEDIUM'}`} style={{ fontSize: '8px' }}>
                            {item.severity || 'MEDIUM'}
                          </span>
                          <span>{item.assigned_to || <span style={{ color: 'var(--text-3)' }}>Unassigned</span>}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
