// Local / VPS entry point: checks the port, connects MongoDB, seeds an empty catalogue, starts listening.
import "dotenv/config";
import net from "node:net";
import app from "./app.js";
import { connectDB, disconnectDB } from "./db.js";
import { seedCatalog } from "./seed/seed.js";

const PORT = Number(process.env.PORT) || 5000;

const portIsFree = port => new Promise(resolve => {
  const probe = net.createServer()
    .once("error", () => resolve(false))
    .once("listening", () => probe.close(() => resolve(true)))
    .listen(port);
});

// Fail fast with a clear message instead of starting a second MongoDB on the same data folder
if (!(await portIsFree(PORT))) {
  console.error(`✗ Port ${PORT} is already in use — the API is probably already running in another terminal.`);
  console.error("  Stop the other one (Ctrl+C) or set a different PORT in .env.");
  process.exit(1);
}

try {
  await connectDB();
} catch (err) {
  console.error(`✗ Could not connect to MongoDB: ${err.message}`);
  process.exit(1);
}
if (await seedCatalog()) console.log("✓ Empty catalogue — seeded categories, products, banners and settings");

const server = app.listen(PORT, () => console.log(`✓ API running on http://localhost:${PORT}`));

const shutdown = async () => {
  server.close();
  await disconnectDB();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
