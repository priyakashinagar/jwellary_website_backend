import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

export const MATERIALS = ["gold", "diamond", "silver", "platinum", "artificial"];

const imageSchema = new mongoose.Schema({ url: { type: String, required: true }, alt: String }, { _id: false });

const variantSchema = new mongoose.Schema(
  { label: { type: String, required: true }, sku: String, priceDelta: { type: Number, default: 0 }, stock: { type: Number, default: 0 } },
  { _id: false }
);

const stoneSchema = new mongoose.Schema(
  { name: String, count: Number, weight: String, details: String },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },

    category: { type: ObjectId, ref: "Category", required: true, index: true },
    subcategory: { type: ObjectId, ref: "Category", index: true },
    occasions: { type: [String], index: true },          // matches Category.matchValue of kind "occasion"
    tags: [String],

    images: { type: [imageSchema], default: [] },
    video: String,

    regularPrice: { type: Number, required: true, min: 0 }, // MRP
    sellingPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },

    material: { type: String, enum: MATERIALS, required: true, index: true },
    purity: String,            // 22K, 18K, 925, PT950 …
    metalColour: String,       // Yellow, Rose, White
    metalWeight: Number,       // grams
    diamond: { weight: String, count: Number, clarity: String, colour: String, cut: String },
    stones: { type: [stoneSchema], default: [] },
    sizes: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },

    stock: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },

    soldCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },

    metaTitle: String,
    metaDescription: String
  },
  { timestamps: true }
);

productSchema.index({ name: "text", shortDescription: "text", tags: "text" });
productSchema.index({ sellingPrice: 1 });

// Keep the discount in sync with the two prices (runs for create, save and insertMany)
productSchema.pre("validate", function () {
  this.discountPercent = this.regularPrice > this.sellingPrice
    ? Math.round(((this.regularPrice - this.sellingPrice) / this.regularPrice) * 100)
    : 0;
});

export default mongoose.model("Product", productSchema);
