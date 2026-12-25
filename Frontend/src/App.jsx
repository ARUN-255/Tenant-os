// App.jsx: Wraps the app in AuthProvider, connects LoginPage, and wires workspace routes inside AppShell. Written by Arun.
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTenant } from './context/TenantProvider';
import { AuthProvider, useAuth } from './context/AuthProvider';
import LoginPage from './pages/LoginPage';
import UnknownCompanyPage from './pages/UnknownCompanyPage';
import AppShell from './components/AppShell';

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
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route
          path="/users"
          element={
            <PlaceholderPage
              title="Users"
              description="UsersPage with DataTable and role assignment arrives on Day 5."
            />
          }
        />
        <Route
          path="/invite"
          element={
            <PlaceholderPage
              title="Invite user"
              description="InviteUsersPage arrives on Day 4."
            />
          }
        />
        <Route
          path="/roles"
          element={
            <PlaceholderPage
              title="Roles"
              description="RolesPage (Sonika) arrives on Day 6."
            />
          }
        />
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
