import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    placement: { type: String, enum: ["hero", "collection", "offer"], default: "hero", index: true },
    eyebrow: String,
    heading: { type: String, required: true },
    headingAccent: String,     // rendered in italic gold on a new line
    description: String,
    buttonText: String,
    buttonLink: String,
    desktopImage: { type: String, required: true },
    mobileImage: String,
    startDate: Date,
    endDate: Date,
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("Banner", bannerSchema);
