import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase, supabaseInitError } from './lib/supabase';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar    from './components/Sidebar';
import Landing    from './pages/Landing';
import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Discovery  from './pages/Discovery';
import NewAudit   from './pages/NewAudit';
import AuditStatusNew from './pages/AuditStatusNew';
import RiskReview from './pages/RiskReview';
import Admin      from './pages/Admin';
import RequestAccess from './pages/RequestAccess';
import { DRTesting, Reports, AuditLogs, Settings } from './pages/OtherPages';
import './App.css';

function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading

  if (supabaseInitError) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0D0D0D',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}>
        <div style={{ maxWidth: 520, textAlign: 'center', color: '#F2F2F2' }}>
          <h1 style={{ fontSize: 28, marginBottom: 12 }}>Configuration error</h1>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: '#CFCFCF' }}>
            {supabaseInitError}
          </p>
          <p style={{ fontSize: 13, lineHeight: 1.6, marginTop: 20, color: '#A7A7A7' }}>
            Create a <code style={{ background: '#111', padding: '2px 6px', borderRadius: 3 }}>sira-platform/.env</code> file with
            <br />
            <strong>REACT_APP_SUPABASE_URL</strong> and <strong>REACT_APP_SUPABASE_ANON_KEY</strong>, then restart the app.
          </p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    // Get current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for login / logout events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Still checking session — show nothing to avoid flash
  if (session === undefined) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0D0D0D',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#4A4845' }}>
          Initialising SIRA...
        </span>
      </div>
    );
  }

  const authed = !!session;

  return (
    <ThemeProvider>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/"      element={<Landing session={session} />} />
        <Route path="/login" element={
          authed
            ? <Navigate to="/dashboard" />
            : <Login onLogin={() => {}} />
        } />
        <Route path="/request-access" element={<RequestAccess />} />

        {/* Protected routes */}
        {authed ? (
          <>
            <Route path="/dashboard"   element={<AppShell><Dashboard /></AppShell>} />
            <Route path="/discovery"   element={<AppShell><Discovery /></AppShell>} />
            <Route path="/risk-review" element={<AppShell><RiskReview /></AppShell>} />
            <Route path="/dr-testing"  element={<AppShell><DRTesting /></AppShell>} />
            <Route path="/reports"     element={<AppShell><Reports /></AppShell>} />
            <Route path="/admin"       element={<AppShell><Admin /></AppShell>} />
            <Route path="/audit-logs"  element={<AppShell><AuditLogs /></AppShell>} />
            <Route path="/new-audit"   element={<AppShell><NewAudit /></AppShell>} />
            <Route path="/audit-status/new" element={<AppShell><AuditStatusNew /></AppShell>} />
            <Route path="/settings"    element={<AppShell><Settings /></AppShell>} />
            <Route path="*"            element={<Navigate to="/dashboard" />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" />} />
        )}
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}