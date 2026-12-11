import mongoose from "mongoose";

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "Registration", required: true },
    title: { type: String, default: "" },
    message: { type: String, required: true },
    type: { 
      type: String, 
      enum: ["request", "approval", "rejection", "info", "warning", "success", "system"], 
      required: true 
    },
    category: {
      type: String,
      enum: ["user_registration", "ngo_approval", "donation", "pickup_request", "system", "alert"],
      default: "system"
    },
    read: { type: Boolean, default: false },
    readAt: { type: Date },
    metadata: { type: Schema.Types.Mixed, default: {} },
    actionUrl: { type: String, default: null },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "low" }
  },
  { timestamps: true }
);

// Indexes for faster queries
notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ priority: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);