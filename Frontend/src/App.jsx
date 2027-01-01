// App.jsx: Wraps the app in AuthProvider, connects LoginPage, and wires workspace routes inside AppShell. Written by Arun.
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTenant } from './context/TenantProvider';
import { AuthProvider, useAuth } from './context/AuthProvider';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PlansPage from './pages/PlansPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import UnknownCompanyPage from './pages/UnknownCompanyPage';
import AppShell from './components/AppShell';
import UsersPage from './pages/UsersPage';
import InviteUsersPage from './pages/InviteUsersPage';
import RolesPage from './pages/RolesPage';
import DashboardPage from './pages/DashboardPage';

function PlaceholderPage({ title, description }) {
  return (
    <section>
      <h1 style={{ marginTop: 0, fontSize: '22px' }}>{title}</h1>
      <p style={{ color: '#8b98a9', fontSize: '14px' }}>{description}</p>
    </section>
  );
}

function TenantRoutes({ tenant }) {
  const { user, loading, login } = useAuth();
  const [loginError, setLoginError] = useState('');

  async function handleLogin(email) {
    setLoginError('');
    try {
      await login(email);
    } catch (err) {
      setLoginError(err.message || 'Login failed');
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: '#e6edf3', backgroundColor: '#0e141e', minHeight: '100vh' }}>
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <LoginPage
              name={tenant.name}
              logoUrl={tenant.logoUrl}
              onLogin={handleLogin}
              error={loginError}
            />
          }
        />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/teams" element={<PlaceholderPage title="Teams Directory" description="Organize teams and departments across your workspace." />} />
        <Route path="/tenants" element={<PlaceholderPage title="Tenants Console" description="Platform owner view for managing all customer workspaces." />} />
        <Route path="/billing" element={<PlaceholderPage title="Billing & Plans" description="Manage your monthly Stripe subscription, seats, and usage." />} />
        <Route path="/audit" element={<PlaceholderPage title="Audit Logs" description="Immutable log of workspace logins, role changes, and events." />} />
        <Route path="/settings" element={<PlaceholderPage title="Workspace Settings" description="Configure branding, security policies, and data exports." />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/invite" element={<InviteUsersPage />} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route
          path="/features"
          element={
            <PlaceholderPage
              title="Feature flags"
              description="FeatureFlagsPage (Dhubail) arrives on Day 5."
            />
          }
        />
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Routes>
    </AppShell>
  );
}

function App() {
  const { tenant, loading, error } = useTenant();

  if (loading) {
    return (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
        Loading workspace...
      </div>
    );
  }

  return (
    <BrowserRouter>
      {tenant ? (
        <AuthProvider>
          <TenantRoutes tenant={tenant} />
        </AuthProvider>
      ) : (
        <Routes>
          <Route path="/" element={<Navigate to="/register" replace />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register/plans" element={<PlansPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/unknown-company"
            element={<UnknownCompanyPage message={error} />}
          />
          <Route
            path="*"
            element={<Navigate to="/unknown-company" replace />}
          />
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
