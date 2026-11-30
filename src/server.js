"use strict";

const app = require("./app");
const env = require("./config/env");
const { connectDatabase, closeDatabase } = require("./db/mongo");

async function start() {
  try {
    await connectDatabase();
    console.log(`[bookclub] connected to MongoDB database "${env.mongoDb}"`);

    const server = app.listen(env.port, env.host, () => {
      console.log(`[bookclub] API listening on http://${env.host}:${env.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`[bookclub] received ${signal}, shutting down`);
      server.close(async () => {
        await closeDatabase();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("[bookclub] failed to start:", error.message);
    process.exit(1);
  }
}

if (process.env.VERCEL) {
  // Deployed as a Vercel function: the runtime owns the socket, so there is no
  // port to bind — export the app instead of calling listen().
  module.exports = app;
} else {
  start();
}
