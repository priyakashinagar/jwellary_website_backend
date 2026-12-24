// Loads the starter catalogue:  npm run seed   (wipes catalogue collections first)
import "dotenv/config";
import { connectDB, disconnectDB } from "../db.js";
import Banner from "../models/Banner.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Setting from "../models/Setting.js";
import * as data from "./catalog.js";

const DAY = 24 * 60 * 60 * 1000;

export async function seedCatalog({ reset = false } = {}) {
  if (!reset && (await Category.estimatedDocumentCount()) > 0) return false;

  await Promise.all([Category, Product, Banner, Review, Setting].map(m => m.deleteMany({})));

  // Categories: types (+ subcategories), materials, occasions
  const bySlug = {};
  let order = 0;
  for (const { children, ...cat } of data.typeCategories) {
    const parent = await Category.create({ ...cat, kind: "type", sortOrder: ++order });
    bySlug[parent.slug] = parent;
    for (const [i, [name, slug]] of children.entries()) {
      bySlug[slug] = await Category.create({ name, slug, parent: parent._id, kind: "type", sortOrder: i + 1, image: parent.image });
    }
  }
  for (const [i, c] of data.materialCategories.entries()) await Category.create({ ...c, kind: "material", sortOrder: i + 1 });
  for (const [i, c] of data.occasionCategories.entries()) await Category.create({ ...c, kind: "occasion", sortOrder: i + 1 });

  // Products
  const now = Date.now();
  const products = await Product.insertMany(
    data.products.map(({ cat, sub, photo, ageDays = 30, ...p }) => ({
      ...p,
      slug: p.name.replace(/œ/g, "oe").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      category: bySlug[cat]._id,
      subcategory: sub ? bySlug[sub]._id : undefined,
      createdAt: new Date(now - ageDays * DAY),
      updatedAt: new Date(now - ageDays * DAY)
    }))
  );
  const bySku = Object.fromEntries(products.map(p => [p.sku, p]));

  // Reviews, then roll ratings up onto products
  await Review.insertMany(data.reviews.map(r => ({ ...r, product: bySku[r.product]._id })));
  const stats = await Review.aggregate([
    { $match: { status: "approved" } },
    { $group: { _id: "$product", rating: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  await Promise.all(stats.map(s =>
    Product.updateOne({ _id: s._id }, { rating: Math.round(s.rating * 10) / 10, reviewCount: s.count }, { timestamps: false })
  ));

  await Banner.insertMany(data.banners);
  await Setting.create(data.settings);
  return true;
}

// Run directly from the CLI
if (process.argv[1]?.endsWith("seed.js")) {
  await connectDB();
  await seedCatalog({ reset: true });
  console.log(`✓ Seeded ${data.products.length} products, categories, banners, settings and reviews`);
  await disconnectDB();
}
