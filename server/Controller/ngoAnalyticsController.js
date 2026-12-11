import FoodDonation from "../Models/foodDonation_model.js";
import PickupRequest from "../Models/pickupRequest_model.js";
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

// Get NGO analytics
export const getNgoAnalytics = async (req, res) => {
  try {
    const ngoId = req.user._id;
    const { timeRange = 'month' } = req.query;

    console.log(`Fetching analytics for NGO: ${ngoId}`);

    // Get all pickup requests by this NGO
    const pickupRequests = await PickupRequest.find({ ngoId })
      .populate('donationId')
      .sort({ createdAt: -1 });

    console.log(`Found ${pickupRequests.length} pickup requests`);

    // Get donations that have been assigned to this NGO
    const assignedDonations = await FoodDonation.find({ assignedToNGO: ngoId })
      .populate('donorId', 'username email contactInfo')
      .sort({ createdAt: -1 });

    // Calculate basic statistics
    const totalPickupRequests = pickupRequests.length;
    const totalAssignedDonations = assignedDonations.length;
    
    // Status distribution for pickup requests
    const pickupStatusCounts = {
      pending: 0,
      approved: 0,
      rejected: 0,
      completed: 0
    };
    
    pickupRequests.forEach(request => {
      if (pickupStatusCounts[request.status] !== undefined) {
        pickupStatusCounts[request.status]++;
      }
    });

    const pickupStatusDistribution = [
      { name: 'Pending', value: pickupStatusCounts.pending, color: '#F59E0B' },
      { name: 'Approved', value: pickupStatusCounts.approved, color: '#10B981' },
      { name: 'Rejected', value: pickupStatusCounts.rejected, color: '#EF4444' },
      { name: 'Completed', value: pickupStatusCounts.completed, color: '#3B82F6' }
    ];

    // Donation status distribution for assigned donations
    const donationStatusCounts = {
      requested: 0,
      picked_up: 0,
      expired: 0,
      available: 0
    };
    
    assignedDonations.forEach(donation => {
      if (donationStatusCounts[donation.status] !== undefined) {
        donationStatusCounts[donation.status]++;
      }
    });

    // Monthly statistics (last 6 months)
    const monthlyStats = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' });
      
      const monthPickups = pickupRequests.filter(request => {
        const requestDate = new Date(request.createdAt);
        return requestDate.getMonth() === monthDate.getMonth() && 
               requestDate.getFullYear() === monthDate.getFullYear();
      });

      const monthDonations = assignedDonations.filter(donation => {
        const donationDate = new Date(donation.createdAt);
        return donationDate.getMonth() === monthDate.getMonth() && 
               donationDate.getFullYear() === monthDate.getFullYear();
      });

      const completedPickups = monthPickups.filter(p => p.status === 'completed').length;
      const approvedPickups = monthPickups.filter(p => p.status === 'approved').length;
      
      const totalFoodQuantity = monthDonations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0);

      monthlyStats.push({
        month: monthName,
        pickupRequests: monthPickups.length,
        completedPickups,
        approvedPickups,
        assignedDonations: monthDonations.length,
        totalFoodQuantity,
        successRate: monthPickups.length > 0 ? Math.round((approvedPickups / monthPickups.length) * 100) : 0
      });
    }

    // Category distribution of received donations
    const categoryCounts = {};
    const categoryQuantity = {};
    
    assignedDonations.forEach(donation => {
      const category = donation.category || 'other';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      categoryQuantity[category] = (categoryQuantity[category] || 0) + (parseInt(donation.quantity) || 0);
    });

    const donationTypes = Object.keys(categoryCounts).map(category => ({
      type: category.charAt(0).toUpperCase() + category.slice(1),
      quantity: categoryQuantity[category],
      count: categoryCounts[category],
      percentage: Math.round((categoryQuantity[category] / assignedDonations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0)) * 100)
    })).sort((a, b) => b.quantity - a.quantity);

    // Top donors for this NGO
    const donorStats = {};
    
    assignedDonations.forEach(donation => {
      if (donation.donorId) {
        const donorId = donation.donorId._id.toString();
        if (!donorStats[donorId]) {
          donorStats[donorId] = {
            name: donation.donorId.username,
            email: donation.donorId.email,
            donations: 0,
            quantity: 0
          };
        }
        donorStats[donorId].donations++;
        donorStats[donorId].quantity += parseInt(donation.quantity) || 0;
      }
    });

    const topDonors = Object.values(donorStats)
      .sort((a, b) => b.donations - a.donations)
      .slice(0, 5);

    // Recent activity
    const recentActivity = pickupRequests.slice(0, 5).map(request => {
      let action = `Pickup request ${request.status}`;
      let donorName = 'Unknown';
      
      if (request.donationId && request.donationId.donorId) {
        donorName = request.donationId.donorId.username || request.donationId.donorId.email;
      }

      if (request.status === 'approved') {
        action = 'Pickup request approved';
      } else if (request.status === 'completed') {
        action = 'Pickup completed';
      } else if (request.status === 'pending') {
        action = 'Pickup request sent';
      } else if (request.status === 'rejected') {
        action = 'Pickup request rejected';
      }

      return {
        id: request._id,
        action,
        donor: donorName,
        time: getTimeAgo(request.createdAt),
        status: request.status,
        quantity: request.donationId?.quantity || 'N/A',
        foodName: request.donationId?.foodName || 'Unknown'
      };
    });

    // Performance metrics
    const approvedPickups = pickupRequests.filter(p => p.status === 'approved' || p.status === 'completed');
    const completedPickups = pickupRequests.filter(p => p.status === 'completed');
    
    const approvalRate = pickupRequests.length > 0 
      ? Math.round((approvedPickups.length / pickupRequests.length) * 100)
      : 0;
    
    const completionRate = approvedPickups.length > 0
      ? Math.round((completedPickups.length / approvedPickups.length) * 100)
      : 0;

    // Calculate total food received
    const totalFoodReceived = assignedDonations.reduce((sum, donation) => 
      sum + (parseInt(donation.quantity) || 0), 0);

    // Calculate average response time
    let totalResponseTime = 0;
    let countResponseTime = 0;
    
    approvedPickups.forEach(pickup => {
      if (pickup.createdAt && pickup.updatedAt) {
        const createdAt = new Date(pickup.createdAt);
        const updatedAt = new Date(pickup.updatedAt);
        totalResponseTime += (updatedAt - createdAt);
        countResponseTime++;
      }
    });
    
    const avgResponseTime = countResponseTime > 0 
      ? (totalResponseTime / (countResponseTime * 3600000)).toFixed(1)
      : 0;

    res.status(200).json({
      overview: {
        totalPickupRequests,
        totalAssignedDonations,
        totalFoodReceived,
        approvalRate: `${approvalRate}%`,
        completionRate: `${completionRate}%`,
        avgResponseTime: `${avgResponseTime} hours`,
        activeDonors: Object.keys(donorStats).length,
        pendingRequests: pickupStatusCounts.pending,
        completedRequests: pickupStatusCounts.completed
      },
      monthlyStats,
      pickupStatusDistribution,
      donationStatusDistribution: [
        { name: 'Requested', value: donationStatusCounts.requested, color: '#F59E0B' },
        { name: 'Picked Up', value: donationStatusCounts.picked_up, color: '#10B981' },
        { name: 'Expired', value: donationStatusCounts.expired, color: '#EF4444' },
        { name: 'Available', value: donationStatusCounts.available, color: '#3B82F6' }
      ],
      topDonors,
      donationTypes,
      recentActivity,
      performanceTrend: calculateNGOPerformanceTrend(pickupRequests, assignedDonations)
    });

  } catch (error) {
    console.error("Error in getNgoAnalytics:", error);
    res.status(500).json({ 
      msg: "Error fetching NGO analytics", 
      error: error.message
    });
  }
};

// Get simplified NGO stats (for dashboard cards)
export const getNgoQuickStats = async (req, res) => {
  try {
    const ngoId = req.user._id;

    const pickupRequests = await PickupRequest.find({ ngoId });
    const assignedDonations = await FoodDonation.find({ assignedToNGO: ngoId });
    
    const stats = {
      totalPickupRequests: pickupRequests.length,
      approvedRequests: pickupRequests.filter(p => p.status === 'approved').length,
      completedRequests: pickupRequests.filter(p => p.status === 'completed').length,
      pendingRequests: pickupRequests.filter(p => p.status === 'pending').length,
      rejectedRequests: pickupRequests.filter(p => p.status === 'rejected').length,
      totalAssignedDonations: assignedDonations.length,
      totalFoodReceived: assignedDonations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0),
      activeDonors: new Set(assignedDonations.map(d => d.donorId?.toString())).size
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error("Error in getNgoQuickStats:", error);
    res.status(500).json({ 
      msg: "Error fetching NGO quick stats", 
      error: error.message 
    });
  }
};

// Helper function for NGO performance trend
const calculateNGOPerformanceTrend = (pickupRequests, assignedDonations) => {
  const trend = [];
  const now = new Date();
  
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    
    const weekRequests = pickupRequests.filter(request => {
      const requestDate = new Date(request.createdAt);
      return requestDate >= weekStart && requestDate < new Date(weekStart.getTime() + 7 * 86400000);
    });

    const weekDonations = assignedDonations.filter(donation => {
      const donationDate = new Date(donation.createdAt);
      return donationDate >= weekStart && donationDate < new Date(weekStart.getTime() + 7 * 86400000);
    });

    const approvedRequests = weekRequests.filter(r => r.status === 'approved' || r.status === 'completed');
    const completedRequests = weekRequests.filter(r => r.status === 'completed');
    const totalFood = weekDonations.reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0);
    
    trend.push({
      week: `Week ${4 - i}`,
      pickupRequests: weekRequests.length,
      approvedRequests: approvedRequests.length,
      completedRequests: completedRequests.length,
      assignedDonations: weekDonations.length,
      totalFood,
      approvalRate: weekRequests.length > 0 ? Math.round((approvedRequests.length / weekRequests.length) * 100) : 0,
      completionRate: approvedRequests.length > 0 ? Math.round((completedRequests.length / approvedRequests.length) * 100) : 0
    });
  }
  
  return trend;
};