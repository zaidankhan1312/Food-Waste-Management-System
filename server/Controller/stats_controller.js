import FoodDonation from "../Models/foodDonation_model.js";
import PickupRequest from "../Models/pickupRequest_model.js";
import registrations from "../Models/user_model.js";

export const getPlatformStats = async (req, res) => {
  try {
    const [
      totalDonations,
      availableDonations,
      pickedUpDonations,
      totalPickups,
      ngos,
      donors,
    ] = await Promise.all([
      FoodDonation.countDocuments(),
      FoodDonation.countDocuments({ status: "available" }),
      FoodDonation.countDocuments({ status: "picked_up" }),
      PickupRequest.countDocuments({ status: "approved" }),
      registrations.countDocuments({ role: "ngo" }),
      registrations.countDocuments({ role: "donor" }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalDonations,
        availableDonations,
        pickedUpDonations,
        totalPickups,
        ngos,
        donors,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      msg: "Failed to fetch platform stats",
      error: error.message,
    });
  }
};
