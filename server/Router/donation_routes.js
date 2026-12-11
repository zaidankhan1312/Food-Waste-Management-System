import express from "express";
import { protect, authorize } from "../Middleware/auth_middleware.js";
import {
  createDonation,
  getAvailableDonations,
  getDonorDonations,
  updateDonationStatus,
  createPickupRequest,
  getPickupRequests,
  respondPickupRequest,
  getAcceptedPickupRequests,
  getAssignedDonations,
  getCompletedPickups
} from "../Controller/donation_controller.js";


const router = express.Router();


// Donor creates donation
router.post("/", protect, authorize("donor", "admin"), createDonation);

// GET all donated items
router.get("/", getAvailableDonations);

// Donor: list own donations
router.get("/me", protect, authorize("donor", "admin"), getDonorDonations);

// Update donation status (donor or admin)
router.patch("/:id/status", protect, updateDonationStatus);

// NGO creates pickup request for a donation
router.post("/request", protect, authorize("ngo"), createPickupRequest);

// Get pickup requests (admin/donor/ngo depending)
router.get("/requests", protect, getPickupRequests);

// Respond to pickup request (approve/reject/complete) - donor or admin
router.patch("/requests/:id/respond", protect, respondPickupRequest);

// Get all accepted (approved) pickup requests
router.get("/requests/accepted", protect, getAcceptedPickupRequests);

router.get("/assigned", protect, getAssignedDonations);


// Get completed/accepted pickup requests
router.get("/completed-pickups", protect, getCompletedPickups);




export default router;