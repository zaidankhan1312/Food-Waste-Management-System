import express from "express";
import {
  createContact,
  getAllContacts,
  getContactById,
  markAsSeen,
  sendResponse,
  updateContactStatus,
  getContactStats,
  deleteContact
} from "../Controller/Contact_Controller.js";
import { protect, authorize } from "../Middleware/auth_middleware.js"; // Adjust path as needed

const router = express.Router();

// Public route - Submit contact form
router.post("/", createContact);

// Admin routes - All protected and restricted to admin only
router.use(protect, authorize("admin"));

// Dashboard statistics
router.get("/stats", getContactStats);

// Get all contacts with filters
router.get("/", getAllContacts);

// Get single contact details
router.get("/:id", getContactById);

// Mark message as seen
router.patch("/:id/seen", markAsSeen);

// Send response to user
router.post("/:id/respond", sendResponse);

// Update status manually
router.put("/:id/status", updateContactStatus);

// Delete contact message
router.delete("/:id", deleteContact);

export default router;