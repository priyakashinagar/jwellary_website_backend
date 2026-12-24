// Vercel serverless entry. Every request is routed here (see vercel.json) and handled by the Express app.
// The MongoDB connection is opened once per function instance and reused across requests.
import app from "../src/app.js";
import { connectDB } from "../src/db.js";
import { seedCatalog } from "../src/seed/seed.js";

let ready = null;

export default async function handler(req, res) {
  try {
    ready ??= connectDB().then(() => seedCatalog());
    await ready;
  } catch (err) {
    ready = null; // retry on the next request
    console.error(err);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "Service temporarily unavailable. Please try again shortly." }));
  }
  return app(req, res);
}
