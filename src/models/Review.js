import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true },
    city: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: String,
    comment: { type: String, required: true },
    images: [String],
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    isFeatured: { type: Boolean, default: false },   // shown in the homepage testimonials
    verifiedPurchase: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);
