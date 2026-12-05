"use strict";

// Vercel entry point. Every /api/* request that lands on this function is
// handed to the same Express app the local server runs, so routes, validation
// and error handling stay identical in both environments.
const app = require("../src/app");

// vercel.json rewrites /api/:path* here, because a plain @vercel/node catch-all
// file only matches a single path segment. That splat rewrite also appends the
// matched path as ?path=…, which would otherwise show up in req.originalUrl,
// the request log and every 404 message; drop it again.
module.exports = (req, res) => {
  const separator = req.url.indexOf("?");
  const pathname = separator === -1 ? req.url : req.url.slice(0, separator);
  const search = separator === -1 ? "" : req.url.slice(separator + 1);

  if (search.includes("path=")) {
    const params = new URLSearchParams(search);
    params.delete("path");
    const query = params.toString();
    req.url = query ? `${pathname}?${query}` : pathname;
  }

  return app(req, res);
};
