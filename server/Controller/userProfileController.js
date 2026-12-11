import UserProfile from "../Models/UserProfile.js";
import FoodDonation from "../Models/foodDonation_model.js";
import PickupRequest from "../Models/pickupRequest_model.js";
import { v2 as cloudinary } from 'cloudinary';
import multer from "multer";
import path from "path";
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary with better error handling
console.log('Cloudinary Config:', {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY ? '***' + process.env.CLOUDINARY_API_KEY.slice(-4) : 'Not set',
  api_secret: process.env.CLOUDINARY_API_SECRET ? '***' + process.env.CLOUDINARY_API_SECRET.slice(-4) : 'Not set'
});

if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.warn('⚠️  Cloudinary environment variables are missing! Image uploads will fail.');
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, JPG, PNG, GIF) are allowed!'));
    }
  }
});

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    let profile = await UserProfile.findOne({ userId })
      .populate("userId", "username email role address organizationName contactInfo status");
    
    if (!profile) {
      // Create default profile using existing user data
      const newProfile = new UserProfile({
        userId: userId,
        fullName: req.user.username || "",
        phoneNumber: req.user.contactInfo || "",
        location: req.user.address || "",
        bio: `${req.user.role === "ngo" ? req.user.organizationName + " - " : ""}${req.user.role.charAt(0).toUpperCase() + req.user.role.slice(1)}`
      });
      
      // Set role-specific defaults
      if (req.user.role === "ngo") {
        newProfile.ngoDetails = {
          registrationNumber: "",
          focusAreas: ["Food Distribution", "Community Support"]
        };
      } else if (req.user.role === "donor") {
        newProfile.donorDetails = {
          organizationType: req.user.organizationName ? "restaurant" : "individual",
          foodPreferences: ["Vegetarian", "Non-Vegetarian"]
        };
      }
      
      await newProfile.save();
      profile = newProfile;
    }
    
    // Calculate stats
    const totalDonations = await FoodDonation.countDocuments({ donorId: userId });
    const completedPickups = await PickupRequest.countDocuments({ 
      ngoId: userId,
      status: "completed" 
    });
    
    // Update stats if needed
    if (profile.stats.totalDonations !== totalDonations || profile.stats.completedPickups !== completedPickups) {
      profile.stats.totalDonations = totalDonations;
      profile.stats.completedPickups = completedPickups;
      await profile.save();
    }
    
    res.status(200).json({
      success: true,
      profile: {
        ...profile.toObject(),
        user: {
          username: req.user.username,
          email: req.user.email,
          role: req.user.role,
          address: req.user.address,
          organizationName: req.user.organizationName,
          contactInfo: req.user.contactInfo,
          status: req.user.status
        }
      }
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { fullName, bio, phoneNumber, location, website, socialLinks, ngoDetails, donorDetails, preferences } = req.body;
    
    let profile = await UserProfile.findOne({ userId });
    
    if (!profile) {
      profile = new UserProfile({ userId });
    }
    
    // Update basic fields
    if (fullName !== undefined) profile.fullName = fullName;
    if (bio !== undefined) profile.bio = bio;
    if (phoneNumber !== undefined) profile.phoneNumber = phoneNumber;
    if (location !== undefined) profile.location = location;
    if (website !== undefined) profile.website = website;
    
    // Update social links
    if (socialLinks) {
      profile.socialLinks = { ...profile.socialLinks, ...socialLinks };
    }
    
    // Update role-specific details
    if (req.user.role === "ngo" && ngoDetails) {
      profile.ngoDetails = { ...profile.ngoDetails, ...ngoDetails };
      // Ensure arrays are properly handled
      if (ngoDetails.focusAreas) profile.ngoDetails.focusAreas = ngoDetails.focusAreas;
      if (ngoDetails.achievements) profile.ngoDetails.achievements = ngoDetails.achievements;
    }
    
    if (req.user.role === "donor" && donorDetails) {
      profile.donorDetails = { ...profile.donorDetails, ...donorDetails };
      if (donorDetails.foodPreferences) profile.donorDetails.foodPreferences = donorDetails.foodPreferences;
    }
    
    // Update preferences
    if (preferences) {
      profile.preferences = { ...profile.preferences, ...preferences };
    }
    
    await profile.save();
    
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Upload profile image
export const uploadProfileImage = async (req, res) => {
  try {
    console.log('=== UPLOAD PROFILE IMAGE START ===');
    
    if (!req.file) {
      console.log('No file received');
      return res.status(400).json({
        success: false,
        message: "No image file provided"
      });
    }

    console.log('File received:', {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });

    const userId = req.user._id;
    console.log('User ID:', userId);

    const profile = await UserProfile.findOne({ userId });
    
    if (!profile) {
      console.log('Profile not found for user:', userId);
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }

    console.log('Found profile:', profile._id);

    // Check if Cloudinary credentials are set
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('Cloudinary credentials missing!');
      return res.status(500).json({
        success: false,
        message: "Image upload service is not configured. Please contact administrator."
      });
    }

    // Delete old image from Cloudinary if exists
    if (profile.profileImage && profile.profileImage.publicId) {
      try {
        console.log('Deleting old image:', profile.profileImage.publicId);
        await cloudinary.uploader.destroy(profile.profileImage.publicId);
        console.log('Old image deleted successfully');
      } catch (deleteError) {
        console.error('Error deleting old image (continuing anyway):', deleteError.message);
      }
    }

    // Upload new image to Cloudinary
    console.log('Uploading to Cloudinary...');
    
    const result = await new Promise((resolve, reject) => {
      const uploadOptions = {
        folder: "foodsave-profiles",
        transformation: [
          { width: 500, height: 500, crop: "fill", gravity: "face" },
          { quality: "auto" }
        ]
      };

      console.log('Cloudinary upload options:', uploadOptions);

      const stream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload stream error:', error);
            reject(error);
          } else {
            console.log('Cloudinary upload successful:', {
              url: result.secure_url,
              public_id: result.public_id
            });
            resolve(result);
          }
        }
      );
      
      stream.end(req.file.buffer);
    });
    
    // Update profile with new image
    profile.profileImage = {
      url: result.secure_url,
      publicId: result.public_id
    };
    
    await profile.save();
    console.log('Profile saved with new image');

    res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully",
      imageUrl: result.secure_url
    });

  } catch (error) {
    console.error("=== UPLOAD PROFILE IMAGE ERROR ===");
    console.error("Error:", error.message);
    console.error("Stack:", error.stack);
    
    // Check for specific Cloudinary errors
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      return res.status(500).json({
        success: false,
        message: "Cloudinary authentication failed. Please check API credentials."
      });
    }
    
    if (error.message.includes('413')) {
      return res.status(400).json({
        success: false,
        message: "Image file is too large. Maximum size is 5MB."
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Failed to upload image. Please try again."
    });
  }
};

// Apply multer middleware
export const uploadMiddleware = upload.single("profileImage");

// Delete profile image
export const deleteProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await UserProfile.findOne({ userId });
    
    if (!profile || !profile.profileImage.publicId) {
      return res.status(404).json({
        success: false,
        message: "Profile image not found"
      });
    }
    
    // Delete image from Cloudinary
    await cloudinary.uploader.destroy(profile.profileImage.publicId);
    
    // Remove image from profile
    profile.profileImage = { url: "", publicId: "" };
    await profile.save();
    
    res.status(200).json({
      success: true,
      message: "Profile image deleted successfully"
    });
  } catch (error) {
    console.error("Delete image error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Get user stats
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await UserProfile.findOne({ userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }
    
    // Get real-time stats
    const totalDonations = await FoodDonation.countDocuments({ donorId: userId });
    
    const totalFoodSavedAgg = await FoodDonation.aggregate([
      { $match: { donorId: userId, status: "picked_up" } },
      { $group: { _id: null, total: { $sum: "$quantity" } } }
    ]);
    
    const completedPickups = await PickupRequest.countDocuments({ 
      ngoId: userId,
      status: "completed" 
    });
    
    const totalFoodSaved = totalFoodSavedAgg[0]?.total || 0;
    
    // Update profile stats
    profile.stats.totalDonations = totalDonations;
    profile.stats.totalFoodSaved = totalFoodSaved;
    profile.stats.completedPickups = completedPickups;
    profile.stats.peopleFed = Math.floor(totalFoodSaved * 10); // Assuming 100g per person
    
    await profile.save();
    
    res.status(200).json({
      success: true,
      stats: profile.stats
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Get public profile
export const getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const profile = await UserProfile.findOne({ userId })
      .populate("userId", "username email role organizationName")
      .select("-preferences -__v");
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }
    
    // Only show public information
    const publicProfile = {
      fullName: profile.fullName,
      bio: profile.bio,
      profileImage: profile.profileImage.url,
      userType: profile.userId.role,
      organizationName: profile.userId.organizationName,
      stats: profile.stats,
      createdAt: profile.createdAt
    };
    
    res.status(200).json({
      success: true,
      profile: publicProfile
    });
  } catch (error) {
    console.error("Get public profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};