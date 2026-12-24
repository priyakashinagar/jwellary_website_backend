import { Router } from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const router = Router();
const GST_RATE = 0.03;
const PAYMENTS = ["upi", "card", "cod"];

const clean = v => String(v ?? "").trim().slice(0, 300);

// POST /api/orders  { customer: {...}, items: [{ slug, qty, size }], payment }
router.post("/", async (req, res) => {
  const { customer = {}, items = [], payment = "upi" } = req.body || {};

  const c = {
    name: clean(customer.name), phone: clean(customer.phone), email: clean(customer.email),
    address: clean(customer.address), city: clean(customer.city), pin: clean(customer.pin)
  };
  const missing = Object.entries(c).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) return res.status(400).json({ message: `Please fill in: ${missing.join(", ")}` });
  if (!/^[0-9]{6}$/.test(c.pin)) return res.status(400).json({ message: "PIN code must be 6 digits" });
  if (!/^\S+@\S+\.\S+$/.test(c.email)) return res.status(400).json({ message: "Please enter a valid email" });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: "Your bag is empty" });
  if (!PAYMENTS.includes(payment)) return res.status(400).json({ message: "Invalid payment method" });

  // Prices always come from the database, never from the browser.
  const slugs = items.map(i => String(i.slug));
  const products = await Product.find({ slug: { $in: slugs } }).lean();
  const bySlug = new Map(products.map(p => [p.slug, p]));

  const lines = [];
  for (const i of items) {
    const p = bySlug.get(String(i.slug));
    const qty = Math.floor(Number(i.qty));
    if (!p || p.status !== "active") return res.status(400).json({ message: "A product in your bag is no longer available" });
    if (!(qty >= 1 && qty <= 9)) return res.status(400).json({ message: "Invalid quantity" });
    lines.push({
      product: p._id, slug: p.slug, name: p.name, photo: p.images?.[0]?.url, price: p.sellingPrice, qty,
      size: p.sizes?.includes(String(i.size)) ? Number(i.size) : undefined
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const orderNumber = "GHN" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);

  const order = await Order.create({ orderNumber, customer: c, items: lines, payment, subtotal, gst, total: subtotal + gst });
  res.status(201).json(order);
});

// GET /api/orders/:orderNumber
router.get("/:orderNumber", async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber }).lean();
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

export default router;
