// getSubdomain.js: reads the company (subdomain) from the request host. Written by Dhubail Akmed.

function getSubdomain(host) {
  if (!host || typeof host !== "string") return null;

  // remove the port and make it lowercase
  const hostname = host.split(":")[0].trim().toLowerCase();
  if (!hostname) return null;

  // IP addresses have no company
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) return null;

  const parts = hostname.split(".");

  // localhost needs 2 parts (company-a.localhost), real domains need 3 (company-a.tenantos.com)
  const minParts = parts[parts.length - 1] === "localhost" ? 2 : 3;
  if (parts.length < minParts) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === "www") return null;

  return subdomain;
}

module.exports = getSubdomain;