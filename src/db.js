import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const here = path.dirname(fileURLToPath(import.meta.url));
const DB_NAME = "roomrd"; // kept from the first release so existing local data stays visible
let memoryServer = null;

const sleep = ms => new Promise(r => setTimeout(r, ms));

/**
 * Starts the bundled local MongoDB on backend/.mongo-data.
 * After a restart (e.g. `node --watch`) the previous mongod can still hold the data folder for a
 * few seconds while it shuts down, so "DBPathInUse" is retried before giving up.
 */
async function startLocalMongo(dbPath) {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const deadline = Date.now() + 15000;
  for (;;) {
    try {
      return await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger", dbName: DB_NAME } });
    } catch (err) {
      if (!/DBPathInUse/.test(String(err?.message)) || Date.now() > deadline) {
        if (/DBPathInUse/.test(String(err?.message))) {
          throw new Error("backend/.mongo-data is being used by another MongoDB process. Is the server already running in another terminal? Stop it (Ctrl+C) and try again.");
        }
        throw err;
      }
      await sleep(1000);
    }
  }
}

// Connects to MONGO_URI, or — when it is not set — boots a local MongoDB whose
// data lives in backend/.mongo-data so development works without installing Mongo.
export async function connectDB() {
  // MONGODB_URI is the name used by Vercel’s MongoDB Atlas integration; accept either
  let uri = (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();

  // Serverless hosts (Vercel) cannot run a local mongod — a real database is required there
  if (!uri && process.env.VERCEL) {
    throw new Error("MONGO_URI is not set. Add your MongoDB Atlas connection string in Vercel → Settings → Environment Variables.");
  }

  if (!uri) {
    const dbPath = path.resolve(here, "../.mongo-data");
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await startLocalMongo(dbPath);
    uri = memoryServer.getUri(DB_NAME);
    console.log("ℹ MONGO_URI not set — using local MongoDB in backend/.mongo-data");
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  } catch (err) {
    // Some ISPs / home routers refuse the DNS SRV lookup that mongodb+srv:// needs.
    // Retry once through public resolvers before giving up.
    if (!/querySrv|ENOTFOUND|ECONNREFUSED.*_mongodb/i.test(String(err?.message))) throw err;
    console.warn("ℹ DNS lookup for MongoDB failed — retrying with public DNS (Google / Cloudflare)");
    dns.setServers(["8.8.8.8", "1.1.1.1", ...dns.getServers()]);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  }
  console.log(`✓ MongoDB connected (${mongoose.connection.name})`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop({ doCleanup: false });
}
