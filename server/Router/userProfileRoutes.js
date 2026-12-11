import express from "express";
import {
    getProfile,
    updateProfile,
    uploadProfileImage,
    deleteProfileImage,
    getUserStats,  // Fixed: getUserState() -> getUserStats
    getPublicProfile,  // Fixed: getMobileProfile -> getPublicProfile
    uploadMiddleware,  // Removed extra closing parenthesis
} from "../Controller/userProfileController.js";  // Also check the path - should be "../controllers/" not "./controller/"
import { protect } from "../Middleware/auth_middleware.js";

const router = express.Router();

// All routes require authentication except public profile
router.use(protect);

// Get user profile
router.get("/", getProfile);

// Update user profile
router.put("/", updateProfile);

// Upload profile image (with multer middleware)
router.post("/upload-image", uploadMiddleware, uploadProfileImage);

// Delete profile image
router.delete("/delete-image", deleteProfileImage);

// Get user stats
router.get("/stats", getUserStats);

// Public route (doesn't require auth for the viewer)
router.get("/public/:userId", getPublicProfile);

export default router;