// App.jsx: Uses TenantProvider context to handle tenant state and subdomain routing. Written by Arun.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTenant } from './context/TenantProvider';
import LoginPage from './pages/LoginPage';
import UnknownCompanyPage from './pages/UnknownCompanyPage';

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
      <Routes>
        {tenant ? (
          <>
            <Route
              path="/login"
              element={
                <LoginPage name={tenant.name} logoUrl={tenant.logoUrl} />
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route
              path="/unknown-company"
              element={<UnknownCompanyPage message={error} />}
            />
            <Route
              path="*"
              element={<Navigate to="/unknown-company" replace />}
            />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
