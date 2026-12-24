import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    slug: String,
    name: String,
    photo: String,
    price: Number,
    qty: { type: Number, min: 1 },
    size: Number
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      pin: { type: String, required: true }
    },
    items: { type: [itemSchema], validate: v => v.length > 0 },
    payment: { type: String, enum: ["upi", "card", "cod"], default: "upi" },
    subtotal: Number,
    gst: Number,
    total: Number,
    status: { type: String, enum: ["placed", "confirmed", "shipped", "delivered", "cancelled"], default: "placed" }
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
