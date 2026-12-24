// Express app (routes + middleware). Started by src/index.js locally and by api/index.js on Vercel.
import "dotenv/config";
import express from "express";
import cors from "cors";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import newsletterRoutes from "./routes/newsletter.js";
import categoryRoutes from "./routes/categories.js";
import { bannerRoutes, contactRoutes, reviewRoutes, settingsRoutes, shippingRoutes } from "./routes/content.js";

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

export default app;
