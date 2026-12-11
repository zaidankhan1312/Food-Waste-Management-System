import mongoose from "mongoose";

const { Schema } = mongoose;

const foodDonationSchema = new Schema(
  {
    donorId: { type: Schema.Types.ObjectId, ref: "Registration", required: true },
    foodName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["bakery", "dairy", "cooked", "uncooked", "other"],
      default: "other",
    },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "kg" }, // e.g. kg, pieces, boxes
    expirationDate: { type: Date, required: false },
    status: {
      type: String,
      enum: ["available", "requested", "assigned", "picked_up", "expired"],
      default: "available",
    },
    location: { type: String, default: "" }, // pickup location
    // optional: store minimal assigned NGO/delivery info
    assignedToNGO: { type: Schema.Types.ObjectId, ref: "Registration", default: null },
    // ADDED: For analytics tracking
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

// ========== ADD THESE INDEXES HERE ==========
// Index for status queries (used in admin dashboard)
foodDonationSchema.index({ status: 1 });

// Index for donor queries
foodDonationSchema.index({ donorId: 1 });

// Index for sorting by creation date
foodDonationSchema.index({ createdAt: -1 });

// Index for category-based queries
foodDonationSchema.index({ category: 1 });

// Index for expiration date alerts
foodDonationSchema.index({ expirationDate: 1 });

// Compound index for common admin queries
foodDonationSchema.index({ status: 1, createdAt: -1 });
foodDonationSchema.index({ donorId: 1, status: 1 });

// Index for assigned NGO queries
foodDonationSchema.index({ assignedToNGO: 1, status: 1 });

// Index for location-based queries
foodDonationSchema.index({ location: "text" });
// ========== END OF INDEXES ==========

const FoodDonation = mongoose.model("FoodDonation", foodDonationSchema);

export default FoodDonation;