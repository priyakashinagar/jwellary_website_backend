import mongoose from "mongoose";

// Single document holding website-wide settings (managed from the admin panel).
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site", unique: true },
    siteName: { type: String, default: "GAHNA" },
    tagline: String,
    logo: String,
    favicon: String,
    contact: { phone: String, whatsapp: String, email: String, address: String, hours: String },
    social: { instagram: String, facebook: String, youtube: String, pinterest: String },
    gstNumber: String,

    shippingCharge: { type: Number, default: 0 },
    freeShippingAbove: { type: Number, default: 0 },
    taxRate: { type: Number, default: 3 },          // GST % on jewellery
    codEnabled: { type: Boolean, default: true },
    codMaxOrder: { type: Number, default: 0 },      // 0 = no limit
    returnWindowDays: { type: Number, default: 15 },
    maintenanceMode: { type: Boolean, default: false },

    announcements: [String],
    homeSections: [{ _id: false, key: String, title: String, enabled: { type: Boolean, default: true } }],
    brandStory: {
      eyebrow: String, title: String, text: String,
      stats: [{ _id: false, value: Number, suffix: String, label: String }]
    },
    instagram: { handle: String, images: [String] }
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
