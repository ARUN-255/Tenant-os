// getSubdomain.js : Extracts the tenant subdomain from window.location.host. Written by Arun.

export function getSubdomain(host = window.location.host){
    if (!host) return null;

    // Remove port number if present (e.g. "company-a.localhost:5173" -> "company-a.localhost")
    const hostname = host.split(':')[0].toLowerCase().trim();
    const parts = hostname.split('.');

    // Handles "company-a.localhost" (2 parts) or production domains like "company-a.tenantos.com" (3+ parts)
    if(hostname.endsWith('.localhost') && parts.length >= 2 && parts[0]){
        return parts[0];
    }

    if(!hostname.endsWith('localhost') && parts.length >= 3 && parts[0] !== 'www'){
        return parts[0];
    }

    return null;
}