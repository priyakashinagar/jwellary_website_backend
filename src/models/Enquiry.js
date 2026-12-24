import mongoose from "mongoose";

// Messages sent from the Contact Us page
const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    subject: String,
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "closed"], default: "new" }
  },
  { timestamps: true }
);

export default mongoose.model("Enquiry", enquirySchema);
