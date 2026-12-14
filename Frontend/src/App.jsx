// App.jsx: Fetches tenant config, applies theme, and handles subdomain routing. Written by Arun.
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getSubdomain } from './utils/getSubdomain';
import { fetchTenantConfig } from './services/tenantApi';

// Fallback theme helper until Altaf's utils/applyTheme.js is merged
function applyThemeFallback(color) {
  if (color) {
    document.documentElement.style.setProperty('--primary-color', color);
  }
}

function PlaceholderLogin({ name, logoUrl, color }) {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '420px', margin: '3rem auto', border: `2px solid ${color || '#2563eb'}`, borderRadius: '8px' }}>
      {logoUrl && <img src={logoUrl} alt={`${name} logo`} style={{ height: '40px', marginBottom: '1rem' }} />}
      <h1 style={{ color: color || '#2563eb' }}>{name} Login</h1>
      <p>Connected to backend config! (Will be replaced by Altaf&apos;s LoginPage).</p>
    </div>
  );
}

function PlaceholderUnknownCompany({ message }) {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: '#b91c1c', textAlign: 'center', marginTop: '3rem' }}>
      <h1>Unknown Company</h1>
      <p>{message || 'No valid company subdomain detected in the URL.'}</p>
    </div>
  );
}

function App() {
  const subdomain = getSubdomain();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(Boolean(subdomain));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!subdomain) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    fetchTenantConfig()
      .then((data) => {
        if (!isMounted) return;
        setTenant(data);
        applyThemeFallback(data.color);
        setErrorMessage('');
      })
      .catch((err) => {
        if (!isMounted) return;
        setTenant(null);
        setErrorMessage(err.message || 'Company not found');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [subdomain]);

  if (loading) {
    return <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>Loading workspace...</div>;
  }

  const isValidTenant = Boolean(subdomain && tenant);

  return (
    <BrowserRouter>
      <Routes>
        {isValidTenant ? (
          <>
            <Route
              path="/login"
              element={<PlaceholderLogin name={tenant.name} logoUrl={tenant.logoUrl} color={tenant.color} />}
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route path="/unknown-company" element={<PlaceholderUnknownCompany message={errorMessage} />} />
            <Route path="*" element={<Navigate to="/unknown-company" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;