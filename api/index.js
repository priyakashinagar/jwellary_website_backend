// Vercel serverless entry. Every request is routed here (see vercel.json) and handled by the Express app.
// The MongoDB connection is opened once per function instance and reused across requests.
import app from "../src/app.js";
import { connectDB } from "../src/db.js";
import { seedCatalog } from "../src/seed/seed.js";

let ready = null;

// Turns a connection error into a hint that is safe to show (no credentials or hostnames)
function dbHint(err) {
  const msg = String(err?.message || "");
  if (/MONGO_URI is not set/.test(msg)) return "MONGO_URI (or MONGODB_URI) is not set for this deployment. Add it in the BACKEND project → Settings → Environment Variables with Production ticked, then Redeploy.";
  if (/bad auth|authentication failed/i.test(msg)) return "MongoDB rejected the username/password in MONGO_URI.";
  if (/whitelist|not authorized|IP|ENOTFOUND|ETIMEOUT|Server selection timed out|querySrv/i.test(msg)) {
    return "Cannot reach MongoDB Atlas — allow 0.0.0.0/0 in Atlas → Network Access and check the cluster address in MONGO_URI.";
  }
  if (/Invalid scheme|Invalid connection string|URI/i.test(msg)) return "MONGO_URI is not a valid MongoDB connection string.";
  return "Database connection failed — check the Vercel function logs.";
}

const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};

export default async function handler(req, res) {
  try {
    ready ??= connectDB().then(() => seedCatalog());
    await ready;
  } catch (err) {
    ready = null; // retry on the next request
    console.error(err);
    // The health check explains what is wrong so it can be fixed from the Vercel dashboard
    if (req.url?.startsWith("/api/health")) return send(res, 503, { ok: false, database: "disconnected", hint: dbHint(err) });
    return send(res, 503, { message: "Our store is temporarily unavailable. Please try again in a few minutes." });
  }
  return app(req, res);
}
