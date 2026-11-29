"use strict";

const { createRemoteJWKSet, jwtVerify } = require("jose");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// Keys are fetched once and cached; BetterAuth rotates them rarely.
const jwks = createRemoteJWKSet(new URL(env.authJwksUrl), {
  cacheMaxAge: 5 * 60 * 1000,
  cooldownDuration: 5 * 1000,
});

// Only pin issuer/audience when they are configured, so local development keeps
// working with whatever origin the client is served from.
const verifyOptions = { clockTolerance: 15 };
if (env.authIssuer) verifyOptions.issuer = env.authIssuer;
if (env.authAudience) verifyOptions.audience = env.authAudience;

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (!token || scheme.toLowerCase() !== "bearer") {
    throw new ApiError(401, "You must be signed in to do that.");
  }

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
