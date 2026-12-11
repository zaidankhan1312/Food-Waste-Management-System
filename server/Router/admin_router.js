// admin_router.js - FIXED VERSION
import express from "express";
import { 
  getAllUsers, 
  getAllNGOs, 
  deleteUser,
  getDashboardStats,
  getTimeAnalytics,
  getTopPerformers,
  getPlatformHealth,
  approveNGO,
  getPendingNGOs
} from "../Controller/admin_controller.js";
import { protect, authorize } from "../Middleware/auth_middleware.js";

const router = express.Router();

// Apply protect middleware to all routes
router.use(protect);

// All routes require admin role
router.use(authorize("admin"));

// ========== USER MANAGEMENT ROUTES ==========
router.get("/users", getAllUsers);
router.get("/ngos", getAllNGOs);
router.delete("/users/:id", deleteUser);

// ========== DASHBOARD ANALYTICS ROUTES ==========
router.get("/dashboard/stats", getDashboardStats);
router.get("/dashboard/analytics", getTimeAnalytics);
router.get("/dashboard/top-performers", getTopPerformers);
router.get("/dashboard/health", getPlatformHealth);

// ========== NGO APPROVAL ROUTES ==========
// FIXED: Removed /admin prefix since it's already in the base path
router.get("/pending-ngos", getPendingNGOs);
router.put("/approve-ngo/:id", approveNGO);

export default router;