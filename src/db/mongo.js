"use strict";

const { MongoClient } = require("mongodb");
const env = require("../config/env");

let client = null;
let database = null;

async function connectDatabase({ attempts = 4 } = {}) {
  if (database) return database;

  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      client = new MongoClient(env.mongoUri, {
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000,
        maxPoolSize: 10,
      });

      await client.connect();
      database = client.db(env.mongoDb);
      await database.command({ ping: 1 });
      await ensureIndexes(database);

      return database;
    } catch (error) {
      lastError = error;
      database = null;
      await client?.close().catch(() => undefined);
      client = null;

      if (attempt < attempts) {
        console.warn(
          `[bookclub] MongoDB connection attempt ${attempt} failed (${error.message}); retrying…`
        );
        await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
      }
    }
  }

  throw lastError;
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection("books").createIndex({ createdAt: -1 }),
    db.collection("books").createIndex({ "addedBy.userId": 1 }),
    db
      .collection("borrows")
      .createIndex({ userId: 1, bookId: 1 }, { unique: true }),
    db.collection("borrows").createIndex({ userId: 1, borrowDate: -1 }),
  ]);
}

function getDb() {
  if (!database) {
    throw new Error("Database is not connected yet.");
  }
  return database;
}

function books() {
  return getDb().collection("books");
}

function borrows() {
  return getDb().collection("borrows");
}

async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

module.exports = { connectDatabase, books, borrows, closeDatabase };
