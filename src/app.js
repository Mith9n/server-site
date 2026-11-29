"use strict";

const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { errorHandler, notFoundHandler } = require("./middleware/error");
const bookRoutes = require("./routes/books.routes");
const borrowRoutes = require("./routes/borrows.routes");

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: [env.clientOrigin, "http://127.0.0.1:3000"],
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

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "bookclub-api" });
});

app.use("/api/books", bookRoutes);
app.use("/api/borrows", borrowRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
