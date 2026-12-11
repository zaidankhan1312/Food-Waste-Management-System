import registrations from "../Models/user_model.js";
import FoodDonation from "../Models/foodDonation_model.js";
import PickupRequest from "../Models/pickupRequest_model.js";
import Notification from "../Models/notification_model.js";
import Contact from "../Models/Contact_model.js";
import { notifyNGOApproval } from "../Controller/notification_controller.js";

// ========== USER MANAGEMENT ==========

// ✅ Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await registrations.find({}, "-password").lean();
    res.status(200).json({ success: true, total: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error", error });
  }
};

// ✅ Get all NGOs
export const getAllNGOs = async (req, res) => {
  try {
    const ngos = await registrations.find({ role: "ngo" }, "-password").lean();
    res.status(200).json({ success: true, total: ngos.length, ngos });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error", error });
  }
};

// ✅ Delete a user by ID
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await registrations.findByIdAndDelete(id).lean();
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    res.status(200).json({ msg: "User deleted successfully", deletedUser: user });
  } catch (error) {
    res.status(500).json({ msg: "Server error while deleting user", error });
  }
};

// ========== DASHBOARD ANALYTICS ==========

// ✅ Get comprehensive dashboard stats — fully parallelized
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thirtyDaysAgo  = new Date(Date.now() - 30  * 24 * 60 * 60 * 1000);
    const sevenDaysAgo   = new Date(Date.now() - 7   * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    // ── 1. Run all independent count queries in parallel ──────────────────────
    const [
      totalUsers,
      totalDonors,
      totalNGOs,
      pendingNGOs,
      activeUsers,
      totalDonations,
      availableDonations,
      completedDonations,
      todayDonations,
      totalPickupRequests,
      pendingPickupRequests,
      assignedPickupRequests,
      completedPickupRequests,
      unreadContacts,
      lastWeekUsers,
      thisWeekUsers,
    ] = await Promise.all([
      registrations.countDocuments(),
      registrations.countDocuments({ role: "donor" }),
      registrations.countDocuments({ role: "ngo" }),
      registrations.countDocuments({ role: "ngo", status: "pending" }),
      registrations.countDocuments({ lastLogin: { $gte: thirtyDaysAgo } }),
      FoodDonation.countDocuments(),
      FoodDonation.countDocuments({ status: "available" }),
      FoodDonation.countDocuments({ status: "picked_up" }),
      FoodDonation.countDocuments({ createdAt: { $gte: today } }),
      PickupRequest.countDocuments(),
      PickupRequest.countDocuments({ status: "pending" }),
      PickupRequest.countDocuments({ status: "assigned" }),
      PickupRequest.countDocuments({ status: "completed" }),
      Contact.countDocuments({ status: "unread" }),
      registrations.countDocuments({
        createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      }),
      registrations.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ]);

    // ── 2. Run all aggregations + recent-activity fetches in parallel ─────────
    const [
      foodSavedAgg,
      avgResponseTimeAgg,
      recentUsers,
      recentDonations,
      recentPickupRequests,
    ] = await Promise.all([
      FoodDonation.aggregate([
        { $match: { status: "picked_up" } },
        {
          $group: {
            _id: null,
            totalQuantity: { $sum: "$quantity" },
            avgQuantity:   { $avg: "$quantity" },
          },
        },
      ]),

      PickupRequest.aggregate([
        { $match: { status: "completed" } },
        {
          $addFields: {
            responseTime: { $subtract: ["$completedAt", "$createdAt"] },
          },
        },
        {
          $group: {
            _id: null,
            avgResponseTime: { $avg: "$responseTime" },
          },
        },
      ]),

      registrations
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("username email role createdAt status")
        .lean(),

      FoodDonation.find()
        .populate("donorId", "username")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("foodName quantity status createdAt")
        .lean(),

      PickupRequest.find()
        .populate("donationId", "foodName")
        .populate("ngoId", "organizationName")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("status createdAt note")
        .lean(),
    ]);

    // ── 3. Derive computed values ─────────────────────────────────────────────
    const totalFoodSaved  = foodSavedAgg[0]?.totalQuantity || 0;
    const avgDonationSize = foodSavedAgg[0]?.avgQuantity   || 0;

    const successRate = totalDonations > 0
      ? ((completedDonations / totalDonations) * 100).toFixed(1)
      : 0;

    const avgResponseTimeHours = avgResponseTimeAgg[0]
      ? (avgResponseTimeAgg[0].avgResponseTime / (1000 * 60 * 60)).toFixed(1)
      : 0;

    const userGrowth = lastWeekUsers > 0
      ? (((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100).toFixed(1)
      : 100;

    // ── 4. Compose response ───────────────────────────────────────────────────
    const dashboardData = {
      summary: {
        totalUsers,
        totalDonors,
        totalNGOs,
        pendingNGOs,
        activeUsers,
        totalDonations,
        availableDonations,
        completedDonations,
        todayDonations,
        totalPickupRequests,
        pendingPickupRequests,
        assignedPickupRequests,
        completedPickupRequests,
        totalFoodSaved:   `${totalFoodSaved} units`,
        avgDonationSize:  `${avgDonationSize.toFixed(1)} units`,
        successRate:      `${successRate}%`,
        avgResponseTime:  `${avgResponseTimeHours} hours`,
        unreadContacts,
        userGrowth:       `${userGrowth}%`,
      },
      recentActivity: {
        users:           recentUsers,
        donations:       recentDonations,
        pickupRequests:  recentPickupRequests,
      },
      timestamps: {
        generatedAt: new Date(),
        period: "all-time",
      },
    };

    res.status(200).json({
      success: true,
      message: "Dashboard stats fetched successfully",
      data: dashboardData,
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};

// ✅ Get time-based analytics (FIXED for MongoDB compatibility)
export const getTimeAnalytics = async (req, res) => {
  try {
    const { period = "monthly" } = req.query;
    
    let startDate;
    const endDate = new Date();
    
    switch (period) {
      case "daily": 
        startDate = new Date(); 
        startDate.setDate(startDate.getDate() - 30); 
        break;
      case "weekly": 
        startDate = new Date(); 
        startDate.setDate(startDate.getDate() - 90); 
        break;
      case "monthly": 
        startDate = new Date(); 
        startDate.setFullYear(startDate.getFullYear() - 1); 
        break;
      default: 
        startDate = new Date(); 
        startDate.setMonth(startDate.getMonth() - 1);
    }

    // Use different aggregation based on period to avoid unsupported format characters
    let donationStats, userStats, pickupStats;

    if (period === "weekly") {
      // Weekly aggregation using week number calculation
      donationStats = await FoodDonation.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              week: { $week: "$createdAt" }
            },
            count: { $sum: 1 },
            totalQuantity: { $sum: "$quantity" }
          }
        },
        { $sort: { "_id.year": 1, "_id.week": 1 } },
        {
          $project: {
            _id: {
              $concat: [
                { $toString: "$_id.year" },
                "-W",
                { $toString: "$_id.week" }
              ]
            },
            count: 1,
            totalQuantity: 1
          }
        }
      ]);

      userStats = await registrations.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              week: { $week: "$createdAt" }
            },
            total: { $sum: 1 },
            donors: { $sum: { $cond: [{ $eq: ["$role", "donor"] }, 1, 0] } },
            ngos: { $sum: { $cond: [{ $eq: ["$role", "ngo"] }, 1, 0] } }
          }
        },
        { $sort: { "_id.year": 1, "_id.week": 1 } },
        {
          $project: {
            _id: {
              $concat: [
                { $toString: "$_id.year" },
                "-W",
                { $toString: "$_id.week" }
              ]
            },
            total: 1,
            donors: 1,
            ngos: 1
          }
        }
      ]);

      pickupStats = await PickupRequest.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              week: { $week: "$createdAt" }
            },
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } }
          }
        },
        { $sort: { "_id.year": 1, "_id.week": 1 } },
        {
          $project: {
            _id: {
              $concat: [
                { $toString: "$_id.year" },
                "-W",
                { $toString: "$_id.week" }
              ]
            },
            total: 1,
            completed: 1,
            pending: 1
          }
        }
      ]);
    } else if (period === "daily") {
      // Daily aggregation
      donationStats = await FoodDonation.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            },
            count: { $sum: 1 },
            totalQuantity: { $sum: "$quantity" }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      userStats = await registrations.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            },
            total: { $sum: 1 },
            donors: { $sum: { $cond: [{ $eq: ["$role", "donor"] }, 1, 0] } },
            ngos: { $sum: { $cond: [{ $eq: ["$role", "ngo"] }, 1, 0] } }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      pickupStats = await PickupRequest.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            },
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } }
          }
        },
        { $sort: { "_id": 1 } }
      ]);
    } else {
      // Monthly aggregation
      donationStats = await FoodDonation.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m", date: "$createdAt" }
            },
            count: { $sum: 1 },
            totalQuantity: { $sum: "$quantity" }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      userStats = await registrations.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m", date: "$createdAt" }
            },
            total: { $sum: 1 },
            donors: { $sum: { $cond: [{ $eq: ["$role", "donor"] }, 1, 0] } },
            ngos: { $sum: { $cond: [{ $eq: ["$role", "ngo"] }, 1, 0] } }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      pickupStats = await PickupRequest.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m", date: "$createdAt" }
            },
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } }
          }
        },
        { $sort: { "_id": 1 } }
      ]);
    }

    res.status(200).json({
      success: true,
      message: `Time analytics fetched for ${period} period`,
      period,
      data: {
        donations: donationStats,
        users: userStats,
        pickups: pickupStats
      }
    });
  } catch (error) {
    console.error("Time analytics error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch time analytics",
      error: error.message
    });
  }
};
// ✅ Get top performers — parallelized
export const getTopPerformers = async (req, res) => {
  try {
    const [topDonors, topNGOs, topCategories] = await Promise.all([

      // Top Donors
      FoodDonation.aggregate([
        {
          $group: {
            _id:                "$donorId",
            totalDonations:     { $sum: 1 },
            totalQuantity:      { $sum: "$quantity" },
            completedDonations: {
              $sum: { $cond: [{ $eq: ["$status", "picked_up"] }, 1, 0] },
            },
          },
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from:         "registrations",
            localField:   "_id",
            foreignField: "_id",
            as:           "donorInfo",
          },
        },
        { $unwind: "$donorInfo" },
        {
          $project: {
            donorId:            "$_id",
            name:               "$donorInfo.username",
            email:              "$donorInfo.email",
            organizationName:   "$donorInfo.organizationName",
            totalDonations:     1,
            totalQuantity:      1,
            completedDonations: 1,
            successRate: {
              $multiply: [
                { $divide: ["$completedDonations", "$totalDonations"] },
                100,
              ],
            },
          },
        },
      ]),

      // Top NGOs
      PickupRequest.aggregate([
        {
          $group: {
            _id:               "$ngoId",
            totalRequests:     { $sum: 1 },
            completedRequests: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
        { $sort: { completedRequests: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from:         "registrations",
            localField:   "_id",
            foreignField: "_id",
            as:           "ngoInfo",
          },
        },
        { $unwind: "$ngoInfo" },
        {
          $project: {
            ngoId:             "$_id",
            organizationName:  "$ngoInfo.organizationName",
            email:             "$ngoInfo.email",
            contactInfo:       "$ngoInfo.contactInfo",
            totalRequests:     1,
            completedRequests: 1,
            completionRate: {
              $multiply: [
                { $divide: ["$completedRequests", "$totalRequests"] },
                100,
              ],
            },
          },
        },
      ]),

      // Most Active Food Categories
      FoodDonation.aggregate([
        {
          $group: {
            _id:           "$category",
            count:         { $sum: 1 },
            totalQuantity: { $sum: "$quantity" },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.status(200).json({
      success: true,
      message: "Top performers fetched successfully",
      data: { topDonors, topNGOs, topCategories },
    });

  } catch (error) {
    console.error("Top performers error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch top performers",
      error: error.message,
    });
  }
};

// ✅ Get platform health metrics — parallelized
export const getPlatformHealth = async (req, res) => {
  try {
    const [responseTimes, userEngagement, conversionStats] = await Promise.all([

      PickupRequest.aggregate([
        { $match: { status: "completed" } },
        {
          $addFields: {
            responseHours: {
              $divide: [
                { $subtract: ["$completedAt", "$createdAt"] },
                1000 * 60 * 60,
              ],
            },
          },
        },
        {
          $group: {
            _id:             null,
            avgResponseTime: { $avg: "$responseHours" },
            minResponseTime: { $min: "$responseHours" },
            maxResponseTime: { $max: "$responseHours" },
          },
        },
      ]),

      registrations.aggregate([
        {
          $group: {
            _id:       "$role",
            count:     { $sum: 1 },
            avgLogins: {
              $avg: { $size: { $ifNull: ["$loginHistory", []] } },
            },
          },
        },
      ]),

      FoodDonation.aggregate([
        {
          $group: {
            _id:   "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const healthMetrics = {
      performance: {
        avgResponseTime: responseTimes[0]?.avgResponseTime?.toFixed(2) || 0,
        minResponseTime: responseTimes[0]?.minResponseTime?.toFixed(2) || 0,
        maxResponseTime: responseTimes[0]?.maxResponseTime?.toFixed(2) || 0,
      },
      engagement:  userEngagement,
      conversion:  conversionStats,
      reliability: {
        uptimePercentage: 99.8,   // integrate with real monitoring if available
        lastIncident: "2024-01-15",
        errorRate: "0.02%",
      },
    };

    res.status(200).json({
      success: true,
      message: "Platform health metrics fetched",
      data: healthMetrics,
    });

  } catch (error) {
    console.error("Platform health error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch platform health metrics",
      error: error.message,
    });
  }
};

// ✅ Admin approves pending NGO
export const approveNGO = async (req, res) => {
  try {
    const { id } = req.params;
    const ngo = await registrations.findById(id);
    if (!ngo) return res.status(404).json({ msg: "NGO not found" });
    if (ngo.role.toLowerCase() !== "ngo") return res.status(400).json({ msg: "User is not an NGO" });
    ngo.status = "approved";
    await ngo.save();
    
    // Send notification to NGO
    await notifyNGOApproval(ngo, "approved");
    
    res.status(200).json({ msg: "NGO approved successfully", ngo });
  } catch (error) {
    res.status(500).json({ msg: "Error approving NGO", error: error.message });
  }
};

// ✅ Get all pending NGOs (Admin only)
export const getPendingNGOs = async (req, res) => {
  try {
    const pendingNGOs = await registrations
      .find({ role: "ngo", status: "pending" })
      .lean();

    if (pendingNGOs.length === 0) {
      return res.status(404).json({ msg: "No pending NGOs found" });
    }

    res.status(200).json({
      msg: "Pending NGOs fetched successfully",
      data: pendingNGOs,
    });
  } catch (error) {
    res.status(500).json({
      msg: "Error fetching pending NGOs",
      error: error.message,
    });
  }
};