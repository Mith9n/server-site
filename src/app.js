"use strict";

const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { connectDatabase } = require("./db/mongo");
const { errorHandler, notFoundHandler } = require("./middleware/error");
const bookRoutes = require("./routes/books.routes");
const borrowRoutes = require("./routes/borrows.routes");

const app = express();

app.disable("x-powered-by");

// Only the origins named in CLIENT_ORIGIN are accepted. A local dev server is
// added on top of them outside production, so a deployment never answers a
// localhost page.
const allowedOrigins = Array.from(
  new Set([
    ...env.clientOrigins,
    ...(env.nodeEnv === "production"
      ? []
      : ["http://localhost:3000", "http://127.0.0.1:3000"]),
  ])
);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    console.log(
      `[bookclub] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`
    );
  });
  next();
});

// Serverless hosts never run src/server.js, so the first request dials MongoDB
// instead. connectDatabase() returns the open pool after the first call.
app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

// A JSON index at the root and at /api: the API has no HTML pages, and a bare
// 404 on those URLs reads like a broken deployment to anyone opening the base
// URL in a browser. /api is the prefix, not a route, so it needs its own entry.
const sendIndex = (req, res) => {
  res.json({
    service: "bookclub-api",
    status: "ok",
    endpoints: {
      health: "/api/health",
      books: "/api/books",
      borrows: "/api/borrows",
    },
  });
};

app.get(["/", "/api"], sendIndex);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "bookclub-api" });
});

app.use("/api/books", bookRoutes);
app.use("/api/borrows", borrowRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
