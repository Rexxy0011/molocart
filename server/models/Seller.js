import mongoose from "mongoose";

const sellerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: { type: String, enum: ["seller", "admin"], default: "seller" },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Seller = mongoose.models.Seller || mongoose.model("Seller", sellerSchema);

export default Seller;
