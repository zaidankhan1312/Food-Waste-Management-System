import FoodDonation from "../Models/foodDonation_model.js";
import Registration from "../Models/user_model.js";

// Helper function to format time ago
const getTimeAgo = (date) => {
  if (!date) return "Just now";
  
  const now = new Date();
  const dateObj = new Date(date);
  const diffMs = now - dateObj;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 30) return `${diffDays} days ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
};

// Get donor analytics
export const getDonorAnalytics = async (req, res) => {
  try {
    const donorId = req.user._id;
    const { timeRange = 'month' } = req.query;

    console.log(`Fetching analytics for donor: ${donorId}`);

    // Get donations by this donor
    const donations = await FoodDonation.find({ donorId })
      .populate('assignedToNGO', 'username organizationName email contactInfo')
      .sort({ createdAt: -1 });

    console.log(`Found ${donations.length} donations`);

    // Calculate basic statistics
    const totalDonations = donations.length;
    const totalQuantity = donations.reduce((sum, donation) => sum + (parseInt(donation.quantity) || 0), 0);
    
    // Status distribution
    const statusCounts = {
      available: 0,
      requested: 0,
      picked_up: 0,
      expired: 0
    };
    
    donations.forEach(donation => {
      if (statusCounts[donation.status] !== undefined) {
        statusCounts[donation.status]++;
      }
    });

    const statusDistribution = [
      { name: 'Available', value: statusCounts.available, color: '#10B981' },
      { name: 'Requested', value: statusCounts.requested, color: '#F59E0B' },
      { name: 'Picked Up', value: statusCounts.picked_up, color: '#3B82F6' },
      { name: 'Expired', value: statusCounts.expired, color: '#EF4444' }
    ];

    // Monthly statistics (last 6 months)
    const monthlyStats = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' });
      
      const monthDonations = donations.filter(donation => {
        const donationDate = new Date(donation.createdAt);
        return donationDate.getMonth() === monthDate.getMonth() && 
               donationDate.getFullYear() === monthDate.getFullYear();
      });

      monthlyStats.push({
        month: monthName,
        donations: monthDonations.length,
        quantity: monthDonations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0),
        picked_up: monthDonations.filter(d => d.status === 'picked_up').length
      });
    }

    // Category distribution
    const categoryCounts = {};
    const categoryQuantity = {};
    
    donations.forEach(donation => {
      const category = donation.category || 'other';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      categoryQuantity[category] = (categoryQuantity[category] || 0) + (parseInt(donation.quantity) || 0);
    });

    const donationTypes = Object.keys(categoryCounts).map(category => ({
      type: category.charAt(0).toUpperCase() + category.slice(1),
      quantity: categoryQuantity[category],
      count: categoryCounts[category],
      percentage: Math.round((categoryQuantity[category] / totalQuantity) * 100)
    })).sort((a, b) => b.quantity - a.quantity);

    // Get NGOs that have picked up donations from this donor
    const ngoDonations = donations.filter(d => d.assignedToNGO && d.status === 'picked_up');
    const ngoStats = {};
    
    ngoDonations.forEach(donation => {
      const ngoId = donation.assignedToNGO._id.toString();
      if (!ngoStats[ngoId]) {
        ngoStats[ngoId] = {
          name: donation.assignedToNGO.organizationName || donation.assignedToNGO.username,
          pickups: 0,
          quantity: 0
        };
      }
      ngoStats[ngoId].pickups++;
      ngoStats[ngoId].quantity += parseInt(donation.quantity) || 0;
    });

    const topNGOs = Object.values(ngoStats)
      .sort((a, b) => b.pickups - a.pickups)
      .slice(0, 5);

    // Recent activity
    const recentActivity = donations.slice(0, 5).map(donation => {
      let action = `Donation ${donation.status}`;
      let ngoName = null;
      
      if (donation.status === 'picked_up' && donation.assignedToNGO) {
        action = 'Donation picked up';
        ngoName = donation.assignedToNGO.organizationName || donation.assignedToNGO.username;
      } else if (donation.status === 'requested') {
        action = 'Donation requested';
      } else if (donation.status === 'available') {
        action = 'Donation posted';
      } else if (donation.status === 'expired') {
        action = 'Donation expired';
      }

      return {
        id: donation._id,
        action,
        ngo: ngoName || 'N/A',
        time: getTimeAgo(donation.createdAt),
        status: donation.status,
        quantity: donation.quantity,
        foodName: donation.foodName
      };
    });

    // Performance metrics
    const pickedUpDonations = donations.filter(d => d.status === 'picked_up');
    const approvalRate = donations.filter(d => d.status === 'requested').length > 0 
      ? Math.round((pickedUpDonations.length / donations.filter(d => d.status === 'requested').length) * 100)
      : 0;

    // Calculate average time from creation to pickup
    let totalPickupTime = 0;
    pickedUpDonations.forEach(donation => {
      const createdAt = new Date(donation.createdAt);
      const updatedAt = new Date(donation.updatedAt);
      totalPickupTime += (updatedAt - createdAt);
    });
    
    const avgPickupTime = pickedUpDonations.length > 0 
      ? (totalPickupTime / (pickedUpDonations.length * 3600000)).toFixed(1)
      : 0;

    res.status(200).json({
      overview: {
        totalDonations,
        totalQuantity,
        avgPickupTime: `${avgPickupTime} hours`,
        approvalRate,
        availableDonations: statusCounts.available,
        pickedUpDonations: statusCounts.picked_up,
        activeNGOs: Object.keys(ngoStats).length
      },
      monthlyStats,
      statusDistribution,
      topNGOs,
      donationTypes,
      recentActivity,
      performanceTrend: calculatePerformanceTrend(donations)
    });

  } catch (error) {
    console.error("Error in getDonorAnalytics:", error);
    res.status(500).json({ 
      msg: "Error fetching donor analytics", 
      error: error.message
    });
  }
};

// Get platform-wide analytics (for admin)
export const getPlatformAnalytics = async (req, res) => {
  try {
    // Check if user is admin
    const user = await Registration.findById(req.user._id);
    if (!user.isAdmin && user.role !== 'admin') {
      return res.status(403).json({ msg: "Admin access required" });
    }

    console.log("Fetching platform analytics");

    // Count users by role
    const donorCount = await Registration.countDocuments({ role: 'donor', status: 'approved' });
    const ngoCount = await Registration.countDocuments({ role: 'ngo', status: 'approved' });
    const pendingNGOCount = await Registration.countDocuments({ role: 'ngo', status: 'pending' });
    
    // Donation statistics
    const totalDonations = await FoodDonation.countDocuments();
    const totalQuantityResult = await FoodDonation.aggregate([
      { $group: { _id: null, total: { $sum: "$quantity" } } }
    ]);
    const totalQuantity = totalQuantityResult[0]?.total || 0;

    // Donations by status
    const donationsByStatus = await FoodDonation.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 }, totalQuantity: { $sum: "$quantity" } } }
    ]);

    // Donations by category
    const donationsByCategory = await FoodDonation.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 }, totalQuantity: { $sum: "$quantity" } } }
    ]);

    // Recent registrations
    const recentRegistrations = await Registration.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username email role status createdAt organizationName');

    // Recent donations
    const recentDonations = await FoodDonation.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('donorId', 'username')
      .populate('assignedToNGO', 'username organizationName');

    // Platform growth (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyGrowth = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      
      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);

      const newUsers = await Registration.countDocuments({
        createdAt: { $gte: monthStart, $lt: monthEnd },
        status: 'approved'
      });

      const newDonations = await FoodDonation.countDocuments({
        createdAt: { $gte: monthStart, $lt: monthEnd }
      });

      const pickedUpDonations = await FoodDonation.countDocuments({
        status: 'picked_up',
        createdAt: { $gte: monthStart, $lt: monthEnd }
      });

      monthlyGrowth.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        newUsers,
        newDonations,
        pickedUpDonations
      });
    }

    // Top donors by donations
    const topDonors = await FoodDonation.aggregate([
      { $group: { 
          _id: "$donorId", 
          donationCount: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" }
      }},
      { $sort: { donationCount: -1 } },
      { $limit: 5 },
      { $lookup: {
          from: "registrations",
          localField: "_id",
          foreignField: "_id",
          as: "donorInfo"
      }},
      { $unwind: "$donorInfo" },
      { $project: {
          name: "$donorInfo.username",
          email: "$donorInfo.email",
          donationCount: 1,
          totalQuantity: 1
      }}
    ]);

    // Top NGOs by pickups
    const topNGOs = await FoodDonation.aggregate([
      { $match: { assignedToNGO: { $ne: null }, status: "picked_up" } },
      { $group: { 
          _id: "$assignedToNGO", 
          pickupCount: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" }
      }},
      { $sort: { pickupCount: -1 } },
      { $limit: 5 },
      { $lookup: {
          from: "registrations",
          localField: "_id",
          foreignField: "_id",
          as: "ngoInfo"
      }},
      { $unwind: "$ngoInfo" },
      { $project: {
          name: "$ngoInfo.organizationName",
          email: "$ngoInfo.email",
          pickupCount: 1,
          totalQuantity: 1
      }}
    ]);

    res.status(200).json({
      userStats: {
        donors: donorCount,
        ngos: ngoCount,
        pendingNGOs: pendingNGOCount,
        totalUsers: donorCount + ngoCount
      },
      donationStats: {
        totalDonations,
        totalQuantity,
        byStatus: donationsByStatus,
        byCategory: donationsByCategory
      },
      recentRegistrations: recentRegistrations.map(user => ({
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
        organizationName: user.organizationName,
        createdAt: user.createdAt
      })),
      recentDonations: recentDonations.map(donation => ({
        id: donation._id,
        foodName: donation.foodName,
        quantity: donation.quantity,
        status: donation.status,
        donor: donation.donorId?.username || 'Unknown',
        ngo: donation.assignedToNGO?.organizationName || donation.assignedToNGO?.username || null,
        createdAt: donation.createdAt
      })),
      platformGrowth: monthlyGrowth,
      topDonors,
      topNGOs,
      summary: {
        totalFoodSaved: totalQuantity,
        avgDonationsPerDonor: donorCount > 0 ? (totalDonations / donorCount).toFixed(1) : 0,
        avgPickupsPerNGO: ngoCount > 0 ? (donationsByStatus.find(d => d._id === 'picked_up')?.count || 0 / ngoCount).toFixed(1) : 0,
        successRate: totalDonations > 0 ? 
          ((donationsByStatus.find(d => d._id === 'picked_up')?.count || 0) / totalDonations * 100).toFixed(1) : 0
      }
    });

  } catch (error) {
    console.error("Error in getPlatformAnalytics:", error);
    res.status(500).json({ 
      msg: "Error fetching platform analytics", 
      error: error.message
    });
  }
};

// Helper function for performance trend
const calculatePerformanceTrend = (donations) => {
  const trend = [];
  const now = new Date();
  
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    
    const weekDonations = donations.filter(donation => {
      const donationDate = new Date(donation.createdAt);
      return donationDate >= weekStart && donationDate < new Date(weekStart.getTime() + 7 * 86400000);
    });

    const pickedUpDonations = weekDonations.filter(d => d.status === 'picked_up');
    
    trend.push({
      week: `Week ${4 - i}`,
      donations: weekDonations.length,
      pickups: pickedUpDonations.length,
      successRate: weekDonations.length > 0 ? Math.round((pickedUpDonations.length / weekDonations.length) * 100) : 0
    });
  }
  
  return trend;
};

// Get simplified donor stats (for dashboard cards)
export const getDonorQuickStats = async (req, res) => {
  try {
    const donorId = req.user._id;

    const donations = await FoodDonation.find({ donorId });
    
    const stats = {
      totalDonations: donations.length,
      totalQuantity: donations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0),
      activeDonations: donations.filter(d => d.status === 'available').length,
      requestedDonations: donations.filter(d => d.status === 'requested').length,
      pickedUpDonations: donations.filter(d => d.status === 'picked_up').length,
      expiredDonations: donations.filter(d => d.status === 'expired').length
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error("Error in getDonorQuickStats:", error);
    res.status(500).json({ msg: "Error fetching quick stats", error: error.message });
  }
};