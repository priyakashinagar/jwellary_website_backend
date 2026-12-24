import { Router } from "express";
import Subscriber from "../models/Subscriber.js";

const router = Router();

// POST /api/newsletter  { email }
router.post("/", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Please enter a valid email" });
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ message: "Subscribed" });
});

export default router;
