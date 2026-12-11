import FoodDonation from "../Models/foodDonation_model.js";
import PickupRequest from "../Models/pickupRequest_model.js";
import registrations from "../Models/user_model.js";
import Notification from "../Models/notification_model.js";
import { notifyNewDonation } from "../Controller/notification_controller.js";


// Create donation (Donor only)
export const createDonation = async (req, res) => {
  try {
    const donorId = req.user._id; // protect middleware sets req.user
    const {
      foodName,
      category,
      quantity,
      unit,
      expirationDate,
      location,
    } = req.body;

    if (!foodName || !quantity) {
      return res.status(400).json({ msg: "foodName and quantity are required" });
    }

    const donation = await FoodDonation.create({
      donorId,
      foodName,
      category,
      quantity,
      unit,
      expirationDate,
      location,
    });

    await notifyNewDonation(donation);

    res.status(201).json({ msg: "Donation created", donation });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};



// Get all available donations (public or authenticated)
export const getAvailableDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({ status: "available" })
      .populate("donorId", "username email")
      .sort({ createdAt: -1 });
    res.status(200).json({ count: donations.length, donations });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};



// Donor: get their own donations
export const getDonorDonations = async (req, res) => {
  try {
    const donorId = req.user._id;
    const donations = await FoodDonation.find({ donorId }).sort({ createdAt: -1 });
    res.status(200).json({ count: donations.length, donations });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};




// Admin or donor: update donation status (e.g., mark expired or picked_up)
// Note: permission checks below
export const updateDonationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // expected one of allowed enums

    const donation = await FoodDonation.findById(id);
    if (!donation) return res.status(404).json({ msg: "Donation not found" });

    // Only donor who created it or admin can update status
    if (req.user.role !== "admin" && donation.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: "Not authorized to update this donation" });
    }

    donation.status = status;
    await donation.save();

    res.status(200).json({ msg: "Donation status updated", donation });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};



// NGO creates a pickup request for a donation
export const createPickupRequest = async (req, res) => {
  try {
    const ngoId = req.user._id;
    const { donationId, note } = req.body;

    const donation = await FoodDonation.findById(donationId);
    if (!donation) return res.status(404).json({ msg: "Donation not found" });
    if (donation.status !== "available") {
      return res.status(400).json({ msg: "Donation not available for request" });
    }

    // Create pickup request
    const request = await PickupRequest.create({
      donationId,
      ngoId,
      note,
    });

    // Mark donation as requested
    donation.status = "requested";
    await donation.save();

  // Notify the donor
  await Notification.create({
  userId: donation.donorId,
  message: `Your donation "${donation.foodName}" has a new pickup request from an NGO.`,
  type: "request",

});

res.status(201).json({ msg: "Pickup request created and donor notified", request });




  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};






// Donor/Admin: view pickup requests for their donations (donor) or all (admin)
export const getPickupRequests = async (req, res) => {
  try {
    const user = req.user;
    let requests;
    if (user.role === "admin") {
      requests = await PickupRequest.find().populate("donationId ngoId");
    } else if (user.role === "donor") {
      // find donations by donor and their requests
      const donations = await FoodDonation.find({ donorId: user._id }).select("_id");
      const donationIds = donations.map((d) => d._id);
      requests = await PickupRequest.find({ donationId: { $in: donationIds } }).populate("donationId ngoId");
    } else {
      // NGO sees its own requests
      requests = await PickupRequest.find({ ngoId: user._id }).populate("donationId ngoId");
    }
    res.status(200).json({ count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};



// Donor/Admin: approve/reject pickup request (donor of donation or admin)
export const respondPickupRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    // Validate action
    if (!["approve", "reject", "complete"].includes(action)) {
      return res.status(400).json({ msg: "Invalid action. Use 'approve', 'reject', or 'complete'" });
    }

    const request = await PickupRequest.findById(id);
    if (!request) return res.status(404).json({ msg: "Pickup request not found" });

    const donation = await FoodDonation.findById(request.donationId);
    if (!donation) return res.status(404).json({ msg: "Donation not found" });

    // Authorization check - updated to allow NGO to complete assigned requests
    if (req.user.role !== "admin") {
      if (action === "complete") {
        // Allow NGO to complete only if they requested it and it's assigned to them
        if (request.ngoId.toString() !== req.user._id.toString() || request.status !== "assigned") {
          return res.status(403).json({ msg: "Not authorized to complete this request" });
        }
      } else {
        // For approve/reject, only admin or donor can do it
        if (donation.donorId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ msg: "Not authorized to respond to this request" });
        }
      }
    }

    // Status transition validation
    if (action === "approve" && request.status !== "pending") {
      return res.status(400).json({ msg: "Only pending requests can be approved" });
    }

    if (action === "reject" && request.status !== "pending") {
      return res.status(400).json({ msg: "Only pending requests can be rejected" });
    }

    if (action === "complete" && request.status !== "assigned") {
      return res.status(400).json({ msg: "Only assigned requests can be completed" });
    }

    // Process action
    if (action === "approve") {
      request.status = "assigned";
      donation.status = "assigned";
      request.assignedAt = Date.now();
      donation.assignedToNGO = request.ngoId;

      await Notification.create({
        userId: request.ngoId,
        message: `Your pickup request for "${donation.foodName}" was approved and assigned to you.`,
        type: "approval",
      });

    } else if (action === "reject") {
      request.status = "rejected";
      donation.status = "available";
      donation.assignedToNGO = null;

      await Notification.create({
        userId: request.ngoId,
        message: `Your pickup request for "${donation.foodName}" was rejected.`,
        type: "rejection",
      });

    } else if (action === "complete") {
      request.status = "completed";
      request.completedAt = Date.now();
      donation.status = "picked_up";

      // Notify donor about completion - using "approval" type since it's a valid enum value
      await Notification.create({
        userId: donation.donorId,
        message: `Your donation "${donation.foodName}" has been picked up by the NGO.`,
        type: "approval", // Using "approval" type since it's a valid enum value
      });
    }

    await request.save();
    await donation.save();

    res.status(200).json({ 
      success: true,
      msg: `Request ${action}d successfully`, 
      request, 
      donation 
    });

  } catch (error) {
    console.error("Error in respondPickupRequest:", error);
    res.status(500).json({ 
      success: false,
      msg: "Server error", 
      error: error.message 
    });
  }
};







// @desc    Get assigned donations for NGO
// @route   GET /api/donations/assigned
// @access  Private (NGO)
export const getAssignedDonations = async (req, res) => {
  try {
    // Check if user is an NGO
    if (req.user.role !== 'ngo') {
      return res.status(403).json({
        success: false,
        msg: "Access denied. Only NGOs can view assigned donations"
      });
    }

    // Get NGO ID from authenticated user
    const ngoId = req.user.id;

    // Find all pickup requests that are assigned to this NGO
    const assignedRequests = await PickupRequest.find({
      ngoId: ngoId,
      status: "assigned"  // Only get assigned requests
    })
      .populate({
        path: 'donationId',
        populate: {
          path: 'donorId',
          select: 'username email contactInfo organizationName phone address'
        }
      })
      .populate('ngoId', 'username organizationName email contactInfo')
      .sort({ updatedAt: -1 }); // Sort by most recent first

    // If no assigned requests found
    if (!assignedRequests || assignedRequests.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        msg: "No assigned donations found",
        assignedRequests: []
      });
    }

    // Format the response
    const formattedRequests = assignedRequests.map(request => ({
      _id: request._id,
      donationId: {
        _id: request.donationId?._id,
        foodName: request.donationId?.foodName || "Unknown Food",
        quantity: request.donationId?.quantity || 0,
        unit: request.donationId?.unit || "units",
        category: request.donationId?.category || "uncategorized",
        location: request.donationId?.location || "Unknown Location",
        expirationDate: request.donationId?.expirationDate,
        description: request.donationId?.description,
        status: request.donationId?.status,
        donorId: request.donationId?.donorId ? {
          _id: request.donationId.donorId._id,
          username: request.donationId.donorId.username || "Anonymous Donor",
          email: request.donationId.donorId.email,
          contactInfo: request.donationId.donorId.contactInfo,
          organizationName: request.donationId.donorId.organizationName
        } : null
      },
      ngoId: {
        _id: request.ngoId?._id,
        username: request.ngoId?.username || "Unknown NGO",
        organizationName: request.ngoId?.organizationName
      },
      status: request.status,
      note: request.note,
      assignedAt: request.updatedAt, // Use updatedAt as assigned time
      createdAt: request.createdAt,
      updatedAt: request.updatedAt
    }));

    res.status(200).json({
      success: true,
      count: formattedRequests.length,
      assignedRequests: formattedRequests
    });

  } catch (error) {
    console.error("Get assigned donations error:", error);
    res.status(500).json({
      success: false,
      msg: "Server error while fetching assigned donations",
      error: error.message
    });
  }
};



// Get all accepted (approved) pickup requests with complete details
export const getAcceptedPickupRequests = async (req, res) => {
  try {
    const requests = await PickupRequest.find({ status: "approved" })
      .populate({
        path: "donationId",
        populate: {
          path: "donorId",
          // 👇 matches OLD backend user schema
          select: "username email contactInfo address",
        },
      })
      .populate({
        path: "ngoId",
        select: "organizationName email contactInfo address",
      })
      .sort({ createdAt: -1 });

    const formattedRequests = requests.map((request) => ({
      _id: request._id,
      status: request.status,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,

      pickupAddress: request.donationId?.location || "N/A",
      scheduledDate: request.assignedAt || request.createdAt,

      donation: {
        _id: request.donationId?._id,
        foodName: request.donationId?.foodName,
        quantity: `${request.donationId?.quantity || ""} ${request.donationId?.unit || ""}`,
        foodType: request.donationId?.category,
        expiryDate: request.donationId?.expirationDate,

        donor: {
          _id: request.donationId?.donorId?._id,
          name: request.donationId?.donorId?.username,
          email: request.donationId?.donorId?.email,

          // ✅ PHONE FIXED (contactInfo)
          phone: request.donationId?.donorId?.contactInfo || "No phone",

          address: request.donationId?.donorId?.address,
        },
      },

      ngo: {
        _id: request.ngoId?._id,
        organizationName: request.ngoId?.organizationName,
        email: request.ngoId?.email,

        // ✅ PHONE FIXED
        phone: request.ngoId?.contactInfo || "No phone",

        address: request.ngoId?.address,
      },
    }));

    res.status(200).json({
      count: formattedRequests.length,
      requests: formattedRequests,
    });
  } catch (error) {
    res.status(500).json({
      msg: "Server error",
      error: error.message,
    });
  }
};

// Get all completed/accepted pickup requests with complete details
export const getCompletedPickups = async (req, res) => {
  try {
    // Get pickup requests that are approved or completed
    const requests = await PickupRequest.find({ 
      status: { $in: ["approved", "completed"] }
    })
      .populate({
        path: "donationId",
        populate: {
          path: "donorId",
          select: "username email contactInfo address organizationName"
        }
      })
      .populate({
        path: "ngoId",
        select: "organizationName email contactInfo address username"
      })
      .sort({ createdAt: -1 });

    // Format the response
    const formattedRequests = requests.map((request) => {
      const donation = request.donationId;
      const donor = donation?.donorId || {};
      const ngo = request.ngoId || {};

      return {
        _id: request._id,
        status: request.status,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        scheduledDate: request.assignedAt || request.createdAt,
        pickupAddress: donation?.location || "N/A",
        donation: {
          _id: donation?._id,
          foodName: donation?.foodName || "Unknown Food",
          quantity: donation?.quantity ? `${donation.quantity} ${donation.unit || "units"}` : "N/A",
          foodType: donation?.category || "Uncategorized",
          expiryDate: donation?.expirationDate,
          description: donation?.description || "",
          donor: {
            _id: donor?._id,
            name: donor?.username || donor?.organizationName || "Anonymous",
            email: donor?.email || "N/A",
            phone: donor?.contactInfo || "N/A",
            address: donor?.address || "N/A"
          }
        },
        ngo: {
          _id: ngo?._id,
          organizationName: ngo?.organizationName || ngo?.username || "Unknown NGO",
          email: ngo?.email || "N/A",
          phone: ngo?.contactInfo || "N/A",
          address: ngo?.address || "N/A"
        }
      };
    });

    res.status(200).json({
      success: true,
      count: formattedRequests.length,
      requests: formattedRequests
    });
  } catch (error) {
    console.error("Get completed pickups error:", error);
    res.status(500).json({
      success: false,
      msg: "Server error",
      error: error.message
    });
  }
};