import mongoose from "mongoose";

const UserProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Registration",
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    default: ""
  },
  bio: {
    type: String,
    default: ""
  },
  profileImage: {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" }
  },
  phoneNumber: {
    type: String,
    default: ""
  },
  location: {
    type: String,
    default: ""
  },
  website: {
    type: String,
    default: ""
  },
  socialLinks: {
    facebook: { type: String, default: "" },
    twitter: { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin: { type: String, default: "" }
  },
  // For NGO specific details
  ngoDetails: {
    registrationNumber: { type: String, default: "" },
    establishedYear: { type: Number, default: null },
    teamSize: { type: String, default: "" },
    focusAreas: [{ type: String }],
    achievements: [{ type: String }]
  },
  // For Donor specific details
  donorDetails: {
    organizationType: { 
      type: String, 
      enum: ["individual", "restaurant", "hotel", "catering", "supermarket", "other"],
      default: "individual"
    },
    foodPreferences: [{ type: String }],
    donationCapacity: { type: String, default: "" },
    deliveryMethod: { type: String, default: "" }
  },
  stats: {
    totalDonations: { type: Number, default: 0 },
    totalFoodSaved: { type: Number, default: 0 }, // in kg
    peopleFed: { type: Number, default: 0 },
    completedPickups: { type: Number, default: 0 }
  },
  preferences: {
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: false }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
UserProfileSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

const UserProfile = mongoose.model("UserProfile", UserProfileSchema);
export default UserProfile;