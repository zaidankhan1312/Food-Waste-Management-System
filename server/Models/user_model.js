import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const registrationSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "donor", "ngo"],
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  organizationName: {
    type: String,
    default: "",
  },
  contactInfo: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    default: "pending",
  },
  
  // ADDED: lastLogin field for tracking active users
  lastLogin: {
    type: Date,
    default: null,
  },
  
  // ADDED: loginHistory for engagement tracking
  loginHistory: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    ipAddress: String,
    userAgent: String
  }]
});

// ========== ADD THESE INDEXES HERE ==========
// Index for role and status queries (used in admin dashboard)
registrationSchema.index({ role: 1, status: 1 });

// Index for sorting by creation date
registrationSchema.index({ createdAt: -1 });

// Index for active users query (lastLogin)
registrationSchema.index({ lastLogin: -1 });

// Index for email lookups (optimizes login)
registrationSchema.index({ email: 1 });

// Index for organization name searches
registrationSchema.index({ organizationName: 1 });

// Compound index for common admin queries
registrationSchema.index({ role: 1, createdAt: -1 });
// ========== END OF INDEXES ==========

// Password hashing middleware
registrationSchema.pre("save", async function (next) {
  const user = this;
  if (!user.isModified("password")) {
    return next();
  }

  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(user.password, salt);
    user.password = hash;
    next();
  } catch (error) {
    next(error);
  }
});

// Method to update last login
registrationSchema.methods.updateLastLogin = async function (ipAddress, userAgent) {
  try {
    this.lastLogin = new Date();
    this.loginHistory.push({
      timestamp: new Date(),
      ipAddress: ipAddress || 'Unknown',
      userAgent: userAgent || 'Unknown'
    });
    
    // Keep only last 10 login records
    if (this.loginHistory.length > 10) {
      this.loginHistory = this.loginHistory.slice(-10);
    }
    
    await this.save();
  } catch (error) {
    console.error("Error updating last login:", error);
  }
};

registrationSchema.methods.generateToken = async function () {
  try {
    return jwt.sign(
      {
        UserID: this._id.toString(),
        userEmail: this.email,
        isAdmin: this.isAdmin,
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "2d" }
    );
  } catch (error) {
    console.log(error);
  }
};

// Model for registration
const registrations = mongoose.model("Registration", registrationSchema);

export default registrations;