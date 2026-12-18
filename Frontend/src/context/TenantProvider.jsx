// TenantProvider.jsx: Fetches tenant branding config once, applies CSS variables, and shares tenant state via React Context. Written by Arun.
import { createContext, useContext, useEffect, useState } from "react";
import { fetchTenantConfig } from "../services/tenantApi";
import { applyTheme } from "../utils/applyTheme";

const TenantContext = createContext(null);

export function TenantProvider({ children }) {
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTenant() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchTenantConfig();
        if (!isMounted) return;

        setTenant(data);
        applyTheme({ color: data.color, logoUrl: data.logoUrl });
      } catch (err) {
        if (!isMounted) return;
        setTenant(null);
        setError(err.message || "Failed to load tenant configuration");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTenant();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <TenantContext.Provider value={{ tenant, loading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error("useTenant must be used inside a TenantProvider");
  }
  return context;
}

export default TenantProvider;
