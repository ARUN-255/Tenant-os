// crossTenantTest.js: proves that a token from one company is blocked on another company. Written by Dhubail Akmed.

const http = require("http");

const PORT = process.env.PORT || 5000;
const EMAIL = process.env.AUDIT_EMAIL || "aarav@company-a.com"; // a company-a user

// sends a request with a chosen company in the Host header
function request({ method = "GET", path, tenant, token, body }) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { Host: `${tenant}.localhost:${PORT}` };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (data) {
      headers["Content-Type"] = "application/json";
      headers["Content-Length"] = Buffer.byteLength(data);
    }
    const req = http.request(
      { hostname: "127.0.0.1", port: PORT, path, method, headers },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          let json = null;
          try { json = JSON.parse(raw); } catch (e) { /* not JSON */ }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

let failed = 0;
function report(name, expected, actual) {
  const pass = expected === actual;
  if (!pass) failed++;
  console.log(`${pass ? "PASS" : "FAIL"}: ${name} (expected ${expected}, got ${actual})`);
}

async function main() {
  // get a token for company-a
  const login = await request({
    method: "POST",
    path: "/api/auth/dev-login",
    tenant: "company-a",
    body: { email: EMAIL },
  });
  if (login.status !== 200 || !login.body || !login.body.token) {
    console.log(`FAIL: could not get a company-a token (status ${login.status})`);
    process.exit(1);
  }
  const token = login.body.token;

  // Test 1: company-a token on company-a
  const t1 = await request({ path: "/api/users", tenant: "company-a", token });
  report("Test 1: company-a token on company-a", 200, t1.status);

  // Test 2: the same token on company-b
  const t2 = await request({ path: "/api/users", tenant: "company-b", token });
  report("Test 2: company-a token on company-b is blocked", 403, t2.status);

  // Test 3: no token
  const t3 = await request({ path: "/api/users", tenant: "company-a" });
  report("Test 3: no token is rejected", 401, t3.status);

  console.log(failed === 0 ? "ALL PASS" : `${failed} test(s) FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log("FAIL: audit could not run:", err.message);
  process.exit(1);
});