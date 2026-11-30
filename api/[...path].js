"use strict";

// Vercel entry point. Every /api/* request that lands on this function is
// handed to the same Express app the local server runs, so routes, validation
// and error handling stay identical in both environments.
module.exports = require("../src/app");
