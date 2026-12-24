// Public, read-only website content: banners, settings, reviews, pincode check, contact form
import { Router } from "express";
import mongoose from "mongoose";
import Banner from "../models/Banner.js";
import Enquiry from "../models/Enquiry.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Setting from "../models/Setting.js";

export const bannerRoutes = Router();
export const settingsRoutes = Router();
export const reviewRoutes = Router();
export const shippingRoutes = Router();
export const contactRoutes = Router();

// GET /api/banners?placement=hero|collection|offer — active banners within their date range
bannerRoutes.get("/", async (req, res) => {
  const now = new Date();
  const filter = {
    isActive: true,
    $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $gte: now } }] }
    ]
  };
  if (req.query.placement) filter.placement = String(req.query.placement);
  res.json(await Banner.find(filter).sort({ sortOrder: 1 }).select("-__v").lean());
});

// GET /api/settings — public website settings
settingsRoutes.get("/", async (_req, res) => {
  const s = await Setting.findOne({ key: "site" }).select("-__v -_id -key -createdAt -updatedAt").lean();
  res.json(s || {});
});

// GET /api/reviews?featured=1 — homepage testimonials
reviewRoutes.get("/", async (req, res) => {
  const filter = { status: "approved" };
  if (req.query.featured) filter.isFeatured = true;
  const items = await Review.find(filter).sort({ createdAt: -1 }).limit(12)
    .populate("product", "name slug images").select("-__v -user").lean();
  res.json(items);
});

// GET /api/reviews/:productId — approved reviews and rating summary
reviewRoutes.get("/:productId", async (req, res) => {
  const id = req.params.productId;
  const product = await Product.findOne(mongoose.isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() }).select("_id").lean();
  if (!product) return res.status(404).json({ message: "Product not found" });

  const items = await Review.find({ product: product._id, status: "approved" }).sort({ createdAt: -1 }).select("-__v -user").lean();
  const distribution = [5, 4, 3, 2, 1].map(star => ({ star, count: items.filter(r => r.rating === star).length }));
  const average = items.length ? Math.round((items.reduce((s, r) => s + r.rating, 0) / items.length) * 10) / 10 : 0;
  res.json({ items, summary: { average, count: items.length, distribution } });
});

// GET /api/shipping/check/:pincode — serviceability and delivery estimate
// Warehouse: Jaipur (302xxx). Estimates by distance band of the PIN code's first digits.
shippingRoutes.get("/check/:pincode", async (req, res) => {
  const pin = String(req.params.pincode);
  if (!/^[1-8][0-9]{5}$/.test(pin)) return res.status(400).json({ message: "Please enter a valid 6-digit PIN code" });

  const settings = await Setting.findOne({ key: "site" }).lean();
  const sameCity = pin.startsWith("302") || pin.startsWith("303");
  const sameState = pin.startsWith("30") || pin.startsWith("31") || pin.startsWith("32") || pin.startsWith("33") || pin.startsWith("34");
  const remote = pin.startsWith("19") || pin.startsWith("79") || pin.startsWith("74");   // J&K, North-East, Andaman
  const [minDays, maxDays] = sameCity ? [1, 2] : sameState ? [2, 4] : remote ? [6, 9] : [3, 6];

  const from = new Date(Date.now() + minDays * 864e5), to = new Date(Date.now() + maxDays * 864e5);
  res.json({
    pincode: pin, serviceable: true, minDays, maxDays,
    estimate: { from, to },
    cod: settings?.codEnabled !== false && !remote
  });
});

// POST /api/contact  { name, email, phone, subject, message }
contactRoutes.post("/", async (req, res) => {
  const clean = v => String(v ?? "").trim().slice(0, 2000);
  const body = { name: clean(req.body?.name), email: clean(req.body?.email).toLowerCase(), phone: clean(req.body?.phone), subject: clean(req.body?.subject), message: clean(req.body?.message) };
  if (!body.name || !body.message) return res.status(400).json({ message: "Please enter your name and message" });
  if (!/^\S+@\S+\.\S+$/.test(body.email)) return res.status(400).json({ message: "Please enter a valid email" });
  await Enquiry.create(body);
  res.status(201).json({ message: "Thank you — our team will get back to you within 24 hours." });
});
