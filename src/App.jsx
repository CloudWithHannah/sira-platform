import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';

import Landing from './pages/Landing';
import Login from './pages/Login';
import RequestAccess from './pages/RequestAccess';
import Dashboard from './pages/Dashboard';
import ClientWorkspace from './pages/ClientWorkspace';
import Admin from './pages/Admin';
import AuditLogs from './pages/Auditlogs';

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = still loading

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => subscription.unsubscribe();
  }, []);

  // Loading state — prevents flash of wrong content
  if (session === undefined) {
    return (
      <div style={{
        height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', color: 'var(--text-3)',
        fontFamily: 'JetBrains Mono, monospace', fontSize: '12px',
      }}>
        Loading...
      </div>
    );
  }

  const authed = !!session;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing session={session} />} />
        <Route path="/login" element={authed ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/request-access" element={<RequestAccess />} />

        {/* Protected */}
        {authed ? (
          <>
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/client/:id"  element={<ClientWorkspace />} />
            <Route path="/admin"       element={<Admin />} />
            <Route path="/audit-logs"  element={<AuditLogs />} />
            <Route path="*"            element={<Navigate to="/dashboard" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </BrowserRouter>
  );
}