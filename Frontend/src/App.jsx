// App.jsx: Sets up subdomain-based page routing for TenantOs. Written by Arun.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getSubdomain } from './utils/getSubdomain';

function PlaceholderLogin({ subdomain }){
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif'}}>
      <h1>Tenant Login: {subdomain}</h1>
      <p>Temporary login placeholder ( will be replaced by Altaf&apos;s LoginPage).</p>
    </div>
  );
}

function PlaceholderUnknownCompany(){
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: '#b91c1c'}}>
    <h1>Unknown Company</h1>
    <p> No valid company subdomain detected in the URL.</p>
    </div>
  );
}

function App() {
  const subdomain = getSubdomain();

  return (
    <BrowserRouter>
      <Routes>
        {subdomain ? (
          <>
            <Route path="/login" element={<PlaceholderLogin subdomain={subdomain} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route path="/unknown-company" element={<PlaceholderUnknownCompany />} />
            <Route path="*" element={<Navigate to="/unknown-company" replace/>} />          
            </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;