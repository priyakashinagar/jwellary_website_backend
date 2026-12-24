import { Router } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { categoryFilter } from "./products.js";

const router = Router();

async function withCounts(cats) {
  return Promise.all(cats.map(async c => {
    const f = await categoryFilter(c.slug);
    return { ...c, productCount: f ? await Product.countDocuments({ status: "active", ...f }) : 0 };
  }));
}

// GET /api/categories?kind=type|material|occasion — top-level categories with children and product counts
router.get("/", async (req, res) => {
  const filter = { isActive: true };
  if (["type", "material", "occasion"].includes(req.query.kind)) filter.kind = req.query.kind;
  const all = await withCounts(await Category.find(filter).sort({ sortOrder: 1, name: 1 }).select("-__v").lean());
  const tops = all.filter(c => !c.parent);
  res.json(tops.map(c => ({ ...c, children: all.filter(s => String(s.parent) === String(c._id)) })));
});

// GET /api/categories/:id — by slug or id, with parent and children
router.get("/:id", async (req, res) => {
  const id = req.params.id;
  const cat = await Category.findOne({ ...(mongoose.isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() }), isActive: true })
    .populate("parent", "name slug").select("-__v").lean();
  if (!cat) return res.status(404).json({ message: "Category not found" });
  const top = cat.parent?._id || cat._id;
  const children = await withCounts(await Category.find({ parent: top, isActive: true }).sort({ sortOrder: 1 }).select("name slug").lean());
  const [self] = await withCounts([cat]);
  res.json({ ...self, children });
});

export default router;
