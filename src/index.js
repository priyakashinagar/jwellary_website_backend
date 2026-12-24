import "dotenv/config";
import net from "node:net";
import express from "express";
import cors from "cors";
import { connectDB, disconnectDB } from "./db.js";
import { seedCatalog } from "./seed/seed.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import newsletterRoutes from "./routes/newsletter.js";
import categoryRoutes from "./routes/categories.js";
import { bannerRoutes, contactRoutes, reviewRoutes, settingsRoutes, shippingRoutes } from "./routes/content.js";

const PORT = Number(process.env.PORT) || 5000;

const app = express();
// Frontend origins allowed to call this API (comma-separated in FRONTEND_ORIGIN)
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",").map(o => o.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/contact", contactRoutes);
// Unknown routes — also what the frontend sees for features whose API is not built yet
app.use((_req, res) => res.status(404).json({ message: "This feature is not available yet. Please try again later.", code: "ROUTE_NOT_FOUND" }));

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.name === "ValidationError" ? 400 : err.status || 500;
  res.status(status).json({ message: status === 500 ? "Something went wrong" : err.message });
});

const portIsFree = port => new Promise(resolve => {
  const probe = net.createServer()
    .once("error", () => resolve(false))
    .once("listening", () => probe.close(() => resolve(true)))
    .listen(port);
});

// Fail fast with a clear message instead of starting a second MongoDB on the same data folder
if (!(await portIsFree(PORT))) {
  console.error(`✗ Port ${PORT} is already in use — the API is probably already running in another terminal.`);
  console.error("  Stop the other one (Ctrl+C) or set a different PORT in server/.env.");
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
