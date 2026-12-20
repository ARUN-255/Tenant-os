<!-- test-notes.md: middleware plan and test results for tenant resolution. Written by Dhubail Akmed. -->

# Test Notes: Tenant Middleware

## 1. How the company address works

- A browser sends a **Host header** with every request, for example `Host: company-a.localhost:5000`.
- The part before the first dot is the **subdomain** (`company-a`). It identifies the tenant.
- Express can read it with `req.headers.host` (or `req.hostname`, which has no port).
- The website calls `/api/...` through the dev proxy, so the server still sees the company address (Arun sets up the proxy to keep the Host header).

## 2. getSubdomain(host) rules

| Input | Output |
|---|---|
| `company-a.localhost:5000` | `company-a` |
| `COMPANY-A.localhost:5000` | `company-a` (lowercase) |
| `company-a.localhost` | `company-a` (no port) |
| `localhost:5000` | `null` (no company) |
| empty or missing host | `null` |

## 3. resolveTenant middleware steps

1. Read the host from `req.headers.host`.
2. Call `getSubdomain(host)`.
3. No subdomain found: send **404** (`Tenant not found`).
4. Look in the cache. If found and not expired, use it.
5. If not in cache, look up the company with Sonika's `findTenantBySubdomain(subdomain)`.
6. Company not found: send **404** (`Tenant not found`).
7. Company status is not `active` (for example `inactive`): send **403** with `{ "error": "Tenant is inactive" }`.
8. Otherwise: store in cache (a Map with a 5-minute expiry), set `req.tenant` (including `connectionString`), call `next()`.

## 4. Test results

Tested with a temporary Express server that used `resolveTenant` and the real master database. Requests were sent with curl using the Host header.

| Test | Expected | Result |
|---|---|---|
| `company-a.localhost:5000` | 200, company-a details | 200 OK, `{"name":"Company A","subdomain":"company-a"}` |
| `company-b.localhost:5000` | 200, company-b details | 200 OK, `{"name":"Company B","subdomain":"company-b"}` |
| `company-c.localhost:5000` | 403 inactive (step 7) | 403 Forbidden, `{"error":"Tenant is inactive"}` |
| `company-x.localhost:5000` | 404 | 404 Not Found, `{"error":"Tenant not found"}` |

Tool used for sending requests: curl.

## 5. Dev login (testing only)

POST /api/auth/dev-login with { "email": "..." } finds the user in the company's own database and returns a token. There is no password yet, so anyone who knows an email can get a token. This route is for testing only and must be replaced by a real login (password method to be confirmed with the mentor).

Test results: existing user gives 200 with a token, unknown email gives 404, missing email gives 400.