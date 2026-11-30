"use strict";

const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

function read(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

// CLIENT_ORIGIN accepts a comma-separated list so a deployment can allow the
// hosted client and a local dev server at the same time.
const clientOrigins = read("CLIENT_ORIGIN", "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const clientOrigin = clientOrigins[0] ?? "http://localhost:3000";
const parsedPort = Number(process.env.PORT ?? "5000");

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  // A shell-level PORT=0 would otherwise bind to a random port.
  port: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000,
  // A hosted container (Render, Railway, Fly…) must bind every interface;
  // local development keeps the loopback so no firewall prompt appears.
  host: process.env.HOST || "127.0.0.1",
  mongoUri: read("MONGODB_URI"),
  mongoDb: read("MONGODB_DB", "readora"),
  clientOrigin,
  clientOrigins,
  // BetterAuth exposes the JWKS used to sign the session JWT on the client app.
  authJwksUrl: read("AUTH_JWKS_URL", `${clientOrigin}/api/auth/jwks`),
  // Optional hardening: pin the JWT issuer/audience when they are known.
  authIssuer: process.env.AUTH_ISSUER || "",
  authAudience: process.env.AUTH_AUDIENCE || "",
  borrowDays: Number(read("BORROW_DAYS", "14")),
  maxCopies: 50,
};
