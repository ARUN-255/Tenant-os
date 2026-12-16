// token.js: creates and checks JWT tokens that carry the user id and the company. Written by Dhubail Akmed.

const jwt = require("jsonwebtoken");

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
}

// payload: { userId, tenant } where tenant is the subdomain
function signToken({ userId, tenant }) {
  return jwt.sign({ userId, tenant }, getSecret(), { expiresIn: "1h" });
}

// throws an error if the token is bad or expired
function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signToken, verifyToken };