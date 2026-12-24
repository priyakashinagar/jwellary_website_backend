import { Router } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

const router = Router();

const SORTS = {
  featured: { isFeatured: -1, soldCount: -1 },
  price_asc: { sellingPrice: 1 },
  price_desc: { sellingPrice: -1 },
  newest: { createdAt: -1 },
  bestselling: { soldCount: -1 },
  popularity: { views: -1, rating: -1 },
  rating: { rating: -1, reviewCount: -1 }
};
const MAX_LIMIT = 48;
const LIST_FIELDS = "-description -stones -variants -metaTitle -metaDescription -__v";

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const list = v => String(v || "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 20);
const byIdOrSlug = id => (mongoose.isValidObjectId(id) ? { _id: id } : { slug: String(id).toLowerCase() });

// Turns a category slug (type, subcategory, material or occasion) into a product filter
export async function categoryFilter(slug) {
  const cat = await Category.findOne({ slug: String(slug).toLowerCase(), isActive: true }).lean();
  if (!cat) return null;
  if (cat.kind === "material") return { material: cat.matchValue };
  if (cat.kind === "occasion") return { occasions: cat.matchValue };
  return cat.parent ? { subcategory: cat._id } : { category: cat._id };
}

// Builds the Mongo filter from query-string params shared by the listing and facets endpoints
async function buildFilter(q) {
  const filter = { status: "active" };
  const and = [];

  if (q.category) {
    const f = await categoryFilter(q.category);
    if (!f) return null;
    and.push(f);
  }
  if (q.subcategory) {
    const sub = await Category.findOne({ slug: String(q.subcategory).toLowerCase() }).lean();
    if (!sub) return null;
    and.push({ subcategory: sub._id });
  }
  const types = list(q.type);
  if (types.length) {
    const cats = await Category.find({ slug: { $in: types }, kind: "type" }).lean();
    and.push({ $or: [{ category: { $in: cats.map(c => c._id) } }, { subcategory: { $in: cats.map(c => c._id) } }] });
  }
  const materials = list(q.material);
  if (materials.length) and.push({ material: { $in: materials } });
  const occasions = list(q.occasion);
  if (occasions.length) and.push({ occasions: { $in: occasions } });
  const purities = list(q.purity);
  if (purities.length) and.push({ purity: { $in: purities } });

  const min = Number(q.minPrice), max = Number(q.maxPrice);
  if (Number.isFinite(min) && min > 0) and.push({ sellingPrice: { $gte: min } });
  if (Number.isFinite(max) && max > 0) and.push({ sellingPrice: { $lte: max } });
  if (q.inStock === "1" || q.inStock === "true") and.push({ stock: { $gt: 0 } });
  const discount = Number(q.discount);
  if (Number.isFinite(discount) && discount > 0) and.push({ discountPercent: { $gte: discount } });

  const ids = list(q.ids);
  if (ids.length) and.push({ $or: [{ slug: { $in: ids } }, { _id: { $in: ids.filter(mongoose.isValidObjectId) } }] });

  const text = String(q.q || "").trim().slice(0, 60);
  if (text) {
    const rx = new RegExp(escapeRegex(text), "i");
    // Category names match from the start of a word, so "ring" finds Rings but not Earrings
    const cats = await Category.find({ name: new RegExp(`\\b${escapeRegex(text)}`, "i"), kind: "type" }).select("_id").lean();
    const catIds = cats.map(c => c._id);
    and.push({ $or: [
      { name: rx }, { shortDescription: rx }, { tags: rx }, { material: rx }, { purity: rx }, { occasions: rx }, { sku: rx },
      { category: { $in: catIds } }, { subcategory: { $in: catIds } }
    ] });
  }

  if (and.length) filter.$and = and;
  return filter;
}

const populateCats = query => query.populate("category subcategory", "name slug");

// GET /api/products?category&subcategory&type&material&occasion&purity&minPrice&maxPrice&inStock&discount&q&ids&sort&page&limit
router.get("/", async (req, res) => {
  const filter = await buildFilter(req.query);
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit) || 12));
  if (!filter) return res.json({ items: [], total: 0, page, pages: 0 });

  const [items, total] = await Promise.all([
    populateCats(Product.find(filter).select(LIST_FIELDS).sort(SORTS[req.query.sort] || SORTS.featured).skip((page - 1) * limit).limit(limit)).lean(),
    Product.countDocuments(filter)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/products/filters?category=… — available filter options with counts
router.get("/filters", async (req, res) => {
  const filter = await buildFilter({ category: req.query.category, q: req.query.q });
  if (!filter) return res.json({ materials: [], types: [], occasions: [], purities: [], price: { min: 0, max: 0 } });

  const [facets] = await Product.aggregate([
    { $match: filter },
    { $facet: {
      materials: [{ $group: { _id: "$material", count: { $sum: 1 } } }],
      types: [{ $group: { _id: "$category", count: { $sum: 1 } } }],
      occasions: [{ $unwind: "$occasions" }, { $group: { _id: "$occasions", count: { $sum: 1 } } }],
      purities: [{ $group: { _id: "$purity", count: { $sum: 1 } } }],
      price: [{ $group: { _id: null, min: { $min: "$sellingPrice" }, max: { $max: "$sellingPrice" } } }],
      inStock: [{ $match: { stock: { $gt: 0 } } }, { $count: "n" }]
    } }
  ]);

  const cats = await Category.find({ isActive: true }).lean();
  const typeName = Object.fromEntries(cats.map(c => [String(c._id), c]));
  const occasionName = Object.fromEntries(cats.filter(c => c.kind === "occasion").map(c => [c.matchValue, c.name]));
  const materialName = Object.fromEntries(cats.filter(c => c.kind === "material").map(c => [c.matchValue, c.name.replace(" Jewellery", "")]));
  const label = s => s.charAt(0).toUpperCase() + s.slice(1);
  const sortDesc = arr => arr.sort((a, b) => b.count - a.count);

  res.json({
    materials: sortDesc(facets.materials.map(m => ({ value: m._id, label: materialName[m._id] || label(m._id), count: m.count }))),
    types: sortDesc(facets.types.filter(t => typeName[t._id]).map(t => ({ value: typeName[t._id].slug, label: typeName[t._id].name, count: t.count }))),
    occasions: sortDesc(facets.occasions.map(o => ({ value: o._id, label: occasionName[o._id] || label(o._id), count: o.count }))),
    purities: sortDesc(facets.purities.filter(p => p._id).map(p => ({ value: p._id, label: p._id, count: p.count }))),
    price: { min: facets.price[0]?.min || 0, max: facets.price[0]?.max || 0 },
    inStockCount: facets.inStock[0]?.n || 0
  });
});

// Curated rails for the homepage
const rail = (extra, sort) => async (req, res) => {
  const limit = Math.min(24, parseInt(req.query.limit) || 8);
  const items = await populateCats(Product.find({ status: "active", ...extra }).select(LIST_FIELDS).sort(sort).limit(limit)).lean();
  res.json(items);
};
router.get("/featured", rail({ isFeatured: true }, { soldCount: -1 }));
router.get("/bestsellers", rail({ isBestSeller: true }, { soldCount: -1 }));
router.get("/new-arrivals", rail({ isNewArrival: true }, { createdAt: -1 }));
router.get("/trending", rail({ isTrending: true }, { views: -1 }));

// GET /api/products/search?q= — quick suggestions for the search box
router.get("/search", async (req, res) => {
  const filter = await buildFilter({ q: req.query.q });
  if (!String(req.query.q || "").trim()) return res.json([]);
  res.json(await Product.find(filter).select("name slug sellingPrice regularPrice images material purity").sort(SORTS.popularity).limit(8).lean());
});

// GET /api/products/:id — by slug or id
router.get("/:id", async (req, res) => {
  const product = await populateCats(Product.findOneAndUpdate(
    { ...byIdOrSlug(req.params.id), status: "active" },
    { $inc: { views: 1 } },
    { new: true, timestamps: false }
  )).select("-__v").lean();
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// GET /api/products/:id/recommendations — related products and frequently-bought-together
router.get("/:id/recommendations", async (req, res) => {
  const product = await Product.findOne(byIdOrSlug(req.params.id)).lean();
  if (!product) return res.status(404).json({ message: "Product not found" });
  const base = { status: "active", _id: { $ne: product._id }, stock: { $gt: 0 } };

  const related = await populateCats(Product.find({ ...base, $or: [{ category: product.category }, { occasions: { $in: product.occasions } }] })
    .select(LIST_FIELDS).sort({ category: 1, soldCount: -1 }).limit(12)).lean();
  // Same category first, then shared occasion
  related.sort((a, b) => (String(b.category._id) === String(product.category)) - (String(a.category._id) === String(product.category)));

  // Complementary pieces: other jewellery types sharing an occasion, at a similar price point
  const boughtTogether = await populateCats(Product.find({
    ...base, category: { $ne: product.category }, occasions: { $in: product.occasions },
    sellingPrice: { $lte: product.sellingPrice * 1.5 }
  }).select(LIST_FIELDS).sort({ soldCount: -1 }).limit(2)).lean();

  res.json({ related: related.slice(0, 8), boughtTogether });
});

export default router;
