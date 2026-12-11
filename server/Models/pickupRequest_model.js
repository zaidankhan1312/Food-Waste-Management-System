import mongoose from "mongoose";
const { Schema } = mongoose;

const pickupRequestSchema = new Schema(
  {
    donationId: { type: Schema.Types.ObjectId, ref: "FoodDonation", required: true },
    ngoId: { type: Schema.Types.ObjectId, ref: "Registration", required: true },
    requestedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "assigned", "completed"],
      default: "pending",
    },
    note: { type: String, default: "" },
    assignedAt: { type: Date },
    completedAt: { type: Date },
    // ADDED: For response time calculations
    responseTime: { type: Number, default: 0 }, // in milliseconds
  },
  { timestamps: true }
);

// ========== ADD THESE INDEXES HERE ==========
// Index for status queries (used in admin dashboard)
pickupRequestSchema.index({ status: 1 });

// Index for NGO queries
pickupRequestSchema.index({ ngoId: 1 });

// Index for donation queries
pickupRequestSchema.index({ donationId: 1 });

// Index for sorting by creation date
pickupRequestSchema.index({ createdAt: -1 });

// Index for completion date
pickupRequestSchema.index({ completedAt: -1 });

// Index for assignment date
pickupRequestSchema.index({ assignedAt: -1 });

// Compound indexes for common queries
pickupRequestSchema.index({ ngoId: 1, status: 1 });
pickupRequestSchema.index({ status: 1, createdAt: -1 });
pickupRequestSchema.index({ donationId: 1, status: 1 });

// Index for response time analytics
pickupRequestSchema.index({ responseTime: 1 });
// ========== END OF INDEXES ==========

// Pre-save middleware to calculate response time for completed requests
pickupRequestSchema.pre("save", function(next) {
  if (this.status === "completed" && this.completedAt && this.createdAt) {
    this.responseTime = this.completedAt - this.createdAt;
  }
  next();
});

const PickupRequest = mongoose.model("PickupRequest", pickupRequestSchema);

export default PickupRequest;