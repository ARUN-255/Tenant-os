// requireAuth.js: checks the JWT and blocks tokens from another company. Written by Dhubail Akmed.

const { verifyToken } = require("./token");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  // no token: 401
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    // bad or expired token: 401
    return res.status(401).json({ error: "Invalid or expired token" });
  }
    // token from another company: 403
  if (!req.tenant || payload.tenant !== req.tenant.subdomain) {
    return res.status(403).json({ error: "Token is not valid for this company" });
  }

  req.user = { userId: payload.userId, tenant: payload.tenant };
  next();
}

module.exports = requireAuth;