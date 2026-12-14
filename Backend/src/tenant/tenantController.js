// tenantController.js: Handles tenant configuration API responses. Written by Arun
// Temporary sample tenants until Dhubail's resolveTenant middleware is merged on Day 5
const SAMPLE_TENANTS = {
    'company-a' : {
        name: 'Company A',
        subdomain: 'company-a',
        color: '#2563eb',
        logoUrl: 'https://placehold.co/120x40/2563eb/ffffff?text=Company+A',
    },
    'company-b': {
        name: 'Company B',
        subdomain: 'company-b',
        color: '#16a34a',
        logoUrl: 'https://placehold.co/120x40/16a34a/ffffff?text=Company+B',
    },
};

function extractSubdomain(host = ''){
    const hostname = host.split(':')[0].toLowerCase().trim();
    const parts = hostname.split('.');
    if(hostname.endsWith('.localhost') && parts.length >= 2 && parts[0]){
        return parts[0];
    }
    return null;
}

const getTenantConfig = (req, res) => {
    // Uses req.tenant once Dhubail's middleware is wired in, otherwise falls back to sample data
    const tenant = req.tenant || SAMPLE_TENANTS[extractSubdomain(req.headers.host)];

    if(!tenant){
        return res.status(404).json({error: 'Tenant not found'});
    }

    return res.status(200).json({
        name: tenant.name,
        subdomain: tenant.subdomain,
        color: tenant.color,
        logoUrl: tenant.logoUrl,
    });
};

module.exports = {getTenantConfig};