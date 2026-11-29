"use strict";

const ApiError = require("../utils/ApiError");

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} does not exist.`));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  // express.json / body-parser rejects malformed or oversized bodies before our
  // routes run; those are client errors, not server failures.
  if (error?.type === "entity.parse.failed") {
    res.status(400).json({ message: "The request body is not valid JSON." });
    return;
  }

  if (error?.type === "entity.too.large") {
    res.status(413).json({ message: "That request body is too large." });
    return;
  }

  const status = error instanceof ApiError ? error.status : 500;
  const message =
    error instanceof ApiError
      ? error.message
      : "Something went wrong on the server. Please try again.";

  if (status >= 500) {
    console.error("[bookclub] unhandled error:", error);
  }

  const payload = { message };
  if (error.errors) payload.errors = error.errors;

  res.status(status).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
