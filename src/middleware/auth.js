"use strict";

const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// jose 6 is published as ESM only. A static require() happens to work on newer
// local Node versions but crashes on the Vercel runtime with ERR_REQUIRE_ESM,
// so it is loaded once through import() and the prepared verifier is cached.
let jose = null;

async function loadJose() {
  if (jose) return jose;

  const { createRemoteJWKSet, jwtVerify } = await import("jose");

  // Keys are fetched once and cached; BetterAuth rotates them rarely.
  const jwks = createRemoteJWKSet(new URL(env.authJwksUrl), {
    cacheMaxAge: 5 * 60 * 1000,
    cooldownDuration: 5 * 1000,
  });

  // Only pin issuer/audience when they are configured, so local development
  // keeps working with whatever origin the client is served from.
  const verifyOptions = { clockTolerance: 15 };
  if (env.authIssuer) verifyOptions.issuer = env.authIssuer;
  if (env.authAudience) verifyOptions.audience = env.authAudience;

  jose = { jwtVerify, jwks, verifyOptions };
  return jose;
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (!token || scheme.toLowerCase() !== "bearer") {
    throw new ApiError(401, "You must be signed in to do that.");
  }

  const { jwtVerify, jwks, verifyOptions } = await loadJose();

  try {
    const { payload } = await jwtVerify(token, jwks, verifyOptions);

    if (!payload.sub) {
      throw new Error("JWT is missing a subject claim.");
    }

    req.user = {
      id: String(payload.sub),
      email: typeof payload.email === "string" ? payload.email : "",
      name: typeof payload.name === "string" ? payload.name : "",
      image: typeof payload.image === "string" ? payload.image : "",
    };
  } catch (error) {
    throw new ApiError(401, "Your session is no longer valid. Please sign in again.");
  }

  next();
}

module.exports = { requireAuth };
