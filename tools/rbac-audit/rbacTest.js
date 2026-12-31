// rbacTest.js: checks that Viewer, Manager and Admin are limited correctly by RBAC. Written by Dhubail Akmed.

const http = require("http");

const PORT = process.env.PORT || 5000;
const STAMP = Date.now();

// company-a users, one for each role (from the seed)
const USERS = {
  admin: "aarav@company-a.com",
  manager: "priya@company-a.com",
  viewer: "rahul@company-a.com",
};

// name of the role field that the invite and assign-role routes expect
// (check Backend/src/user/userController.js)
const ROLE_FIELD = "roleId";

// sends a request with a chosen company in the Host header
function call(tenant, method, path, token, body) {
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

const idOf = (o) => (o ? o.id || o._id : undefined);
const asList = (b) => (Array.isArray(b) ? b : (b && (b.users || b.roles || b.items)) || []);

let failed = 0;
let count = 0;
function report(name, expected, actual) {
  count++;
  const pass = expected === actual;
  if (!pass) failed++;
  console.log(`${pass ? "PASS" : "FAIL"}: ${count}. ${name} (expected ${expected}, got ${actual})`);
}

async function login(email) {
  const r = await call("company-a", "POST", "/api/auth/dev-login", null, { email });
  if (r.status !== 200 || !r.body || !r.body.token) {
    console.log(`FAIL: could not log in as ${email} (status ${r.status})`);
    process.exit(1);
  }
  return r.body.token;
}

async function main() {
  const admin = await login(USERS.admin);
  const manager = await login(USERS.manager);
  const viewer = await login(USERS.viewer);

  // data needed by the tests: role ids and user ids of company-a
  const roles = asList((await call("company-a", "GET", "/api/roles", admin)).body);
  const viewerRole = roles.find((r) => r.name === "Viewer");
  const users = asList((await call("company-a", "GET", "/api/users", admin)).body);
  const viewerUser = users.find((u) => u.email === USERS.viewer);
  if (!viewerRole || !viewerUser) {
    console.log("FAIL: could not find the Viewer role or the Viewer user (are the seeds run?)");
    process.exit(1);
  }
  const viewerRoleId = idOf(viewerRole);

  // --- Viewer: can only read ---
  const t1 = await call("company-a", "GET", "/api/users", viewer);
  report("Viewer: GET /api/users", 200, t1.status);

  const t2 = await call("company-a", "POST", "/api/users/invite", viewer, {
    name: "Audit Viewer Invite",
    email: `audit-viewer-${STAMP}@company-a.com`,
    [ROLE_FIELD]: viewerRoleId,
  });
  report("Viewer: invite a user is blocked", 403, t2.status);

  const flags = asList((await call("company-a", "GET", "/api/features", viewer)).body);
  const reports = flags.find((f) => f.key === "reports");
  const current = reports ? reports.enabled : true;

  const t3 = await call("company-a", "PUT", "/api/features/reports", viewer, { enabled: !current });
  report("Viewer: toggle a feature flag is blocked", 403, t3.status);

  // --- Manager: can invite, cannot manage roles ---
  const t4 = await call("company-a", "POST", "/api/users/invite", manager, {
    name: "Audit Invited User",
    email: `audit-${STAMP}@company-a.com`,
    [ROLE_FIELD]: viewerRoleId,
  });
  report("Manager: invite a Viewer", 201, t4.status);
  const invitedId = idOf(t4.body) || idOf(t4.body && t4.body.user);

  const t5 = await call("company-a", "PUT", `/api/users/${idOf(viewerUser)}/role`, manager, {
    [ROLE_FIELD]: viewerRoleId,
  });
  report("Manager: change a user's role is blocked", 403, t5.status);

  const t6 = await call("company-a", "POST", "/api/roles", manager, {
    name: `Audit blocked role ${STAMP}`,
    permissions: ["data:view"],
  });
  report("Manager: create a role is blocked", 403, t6.status);

  const t7 = await call("company-a", "PUT", "/api/features/reports", manager, { enabled: !current });
  report("Manager: toggle a feature flag is blocked", 403, t7.status);

  // --- Admin: can manage everything in its company ---
  const t8 = await call("company-a", "POST", "/api/roles", admin, {
    name: `Audit custom role ${STAMP}`,
    permissions: ["data:view", "data:edit"],
  });
  report("Admin: create a custom role", 201, t8.status);
  const customRoleId = idOf(t8.body) || idOf(t8.body && t8.body.role);

  let t9 = { status: "no invited user or role id" };
  if (invitedId && customRoleId) {
    t9 = await call("company-a", "PUT", `/api/users/${invitedId}/role`, admin, {
      [ROLE_FIELD]: customRoleId,
    });
  }
  report("Admin: assign the custom role to the invited user", 200, t9.status);

  // sets the flag to the value it already has, so the data does not change
  const t10 = await call("company-a", "PUT", "/api/features/reports", admin, { enabled: current });
  report("Admin: toggle a feature flag", 200, t10.status);

  // --- Other company and no token ---
  const t11 = await call("company-b", "GET", "/api/users", admin);
  report("Admin token of company-a on company-b is blocked", 403, t11.status);

  const t12 = await call("company-a", "GET", "/api/users", null);
  report("No token is rejected", 401, t12.status);

  console.log(failed === 0 ? "ALL PASS" : `${failed} test(s) FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log("FAIL: audit could not run:", err.message);
  process.exit(1);
});