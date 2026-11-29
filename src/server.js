"use strict";

const app = require("./app");
const env = require("./config/env");
const { connectDatabase, closeDatabase } = require("./db/mongo");

async function start() {
  try {
    await connectDatabase();
    console.log(`[bookclub] connected to MongoDB database "${env.mongoDb}"`);

    const server = app.listen(env.port, "127.0.0.1", () => {
      console.log(`[bookclub] API listening on http://127.0.0.1:${env.port}`);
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

start();
