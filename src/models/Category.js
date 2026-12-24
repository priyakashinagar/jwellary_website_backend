import mongoose from "mongoose";

// kind:
//   "type"     — jewellery type (Rings, Earrings…); products reference it via `category` / `subcategory`
//   "material" — Gold / Diamond / Silver / Artificial Jewellery; matches Product.material = matchValue
//   "occasion" — Bridal, Festive…; matches Product.occasions contains matchValue
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    kind: { type: String, enum: ["type", "material", "occasion"], default: "type", index: true },
    matchValue: String,
    description: { type: String, default: "" },
    image: String,
    banner: String,
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    showInMenu: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Category", categorySchema);
