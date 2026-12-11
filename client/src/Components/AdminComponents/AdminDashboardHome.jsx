import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaSync, 
  FaExclamationTriangle, 
  FaCalendarAlt,
  FaChartPie,
  FaDonate,
  FaUsers,
  FaHandHoldingHeart,
  FaTruck,
  FaBell,
  FaRocket,
  FaShieldAlt,
  FaLeaf,
  FaHeartbeat,
  FaArrowUp,
  FaArrowDown,
  FaFilter,
  FaDownload,
  FaStar,
  FaUser,
  FaChevronLeft,
  FaChevronRight
} from "react-icons/fa";
import { motion } from "framer-motion";
import AdminStatsCards from "./AdminStatsCards";
import RecentActivity from "./RecentActivity";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

const AdminDashboardHome = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [topPerformers, setTopPerformers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartPeriod, setChartPeriod] = useState("weekly");
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState("");
  
  // Pagination state for Recent Activity
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [paginatedActivities, setPaginatedActivities] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalActivities, setTotalActivities] = useState(0);

  // Fetch analytics data function
  const fetchAnalyticsData = async (period) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      const analyticsResponse = await axios.get(
        `http://localhost:3000/api/admin/dashboard/analytics?period=${period}`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        }
      );
      if (analyticsResponse.data.success) {
        setAnalyticsData(analyticsResponse.data.data);
      }
    } catch (analyticsError) {
      console.warn("Analytics fetch warning:", analyticsError);
    }
  };

  // Fetch top performers data
  const fetchTopPerformers = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      const performersResponse = await axios.get(
        "http://localhost:3000/api/admin/dashboard/top-performers",
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        }
      );
      if (performersResponse.data.success) {
        setTopPerformers(performersResponse.data.data);
      }
    } catch (performersError) {
      console.warn("Top performers fetch warning:", performersError);
    }
  };

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setFetchError("");
      const token = localStorage.getItem("token");
      
      if (!token) {
        setFetchError("No authentication token found. Please login again.");
        setLoading(false);
        return;
      }

      // Fetch dashboard stats
      const statsResponse = await axios.get(
        "http://localhost:3000/api/admin/dashboard/stats",
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        }
      );

      console.log("Dashboard stats response:", statsResponse.data);

      if (statsResponse.data.success) {
        setDashboardData(statsResponse.data.data);
      } else {
        setFetchError(statsResponse.data.message || "Failed to fetch dashboard stats");
      }

      // Fetch analytics and top performers in parallel
      await Promise.all([
        fetchAnalyticsData(chartPeriod),
        fetchTopPerformers()
      ]);

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      if (err.response) {
        setFetchError(`Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`);
      } else if (err.request) {
        setFetchError("No response from server. Check your connection.");
      } else {
        setFetchError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update pagination when dashboard data changes
  useEffect(() => {
    if (dashboardData?.recentActivity) {
      const activities = getAllActivities();
      setTotalActivities(activities.length);
      const total = Math.ceil(activities.length / itemsPerPage);
      setTotalPages(total > 0 ? total : 1);
      
      // Reset to page 1 when data changes
      setCurrentPage(1);
      updatePaginatedActivities(activities, 1);
    }
  }, [dashboardData]);

  // Get all activities combined
  const getAllActivities = () => {
    const activities = [];
    
    // Add user activities
    if (dashboardData?.recentActivity?.users) {
      dashboardData.recentActivity.users.forEach(user => {
        activities.push({
          type: "user",
          icon: <FaUser className="w-5 h-5 text-emerald-500" />,
          title: `New ${user.role} registered`,
          description: `${user.username} (${user.email})`,
          time: new Date(user.createdAt).toLocaleDateString(),
          status: user.status,
          color: "bg-emerald-50 border-emerald-100",
          createdAt: new Date(user.createdAt).getTime()
        });
      });
    }

    // Add donation activities
    if (dashboardData?.recentActivity?.donations) {
      dashboardData.recentActivity.donations.forEach(donation => {
        activities.push({
          type: "donation",
          icon: <FaDonate className="w-5 h-5 text-green-500" />,
          title: "New donation created",
          description: `${donation.foodName} - ${donation.quantity} units`,
          time: new Date(donation.createdAt).toLocaleDateString(),
          status: donation.status,
          color: "bg-green-50 border-green-100",
          createdAt: new Date(donation.createdAt).getTime()
        });
      });
    }

    // Add pickup activities
    if (dashboardData?.recentActivity?.pickupRequests) {
      dashboardData.recentActivity.pickupRequests.forEach(pickup => {
        activities.push({
          type: "pickup",
          icon: <FaHandHoldingHeart className="w-5 h-5 text-purple-500" />,
          title: "Pickup request created",
          description: `${pickup.ngoId?.organizationName || 'NGO'} requested pickup`,
          time: new Date(pickup.createdAt).toLocaleDateString(),
          status: pickup.status,
          color: "bg-purple-50 border-purple-100",
          createdAt: new Date(pickup.createdAt).getTime()
        });
      });
    }

    // Sort by date (most recent first)
    activities.sort((a, b) => b.createdAt - a.createdAt);
    
    return activities;
  };

  // Update paginated activities
  const updatePaginatedActivities = (activities, page) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = activities.slice(startIndex, endIndex);
    setPaginatedActivities(paginated);
  };

  // Handle next page
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      const activities = getAllActivities();
      updatePaginatedActivities(activities, newPage);
    }
  };

  // Handle previous page
  const handlePrevPage = () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      const activities = getAllActivities();
      updatePaginatedActivities(activities, newPage);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
  };

  const handlePeriodChange = (period) => {
    setChartPeriod(period);
    fetchAnalyticsData(period);
  };

  // Prepare chart data from analytics
  const prepareChartData = () => {
    if (!analyticsData?.donations || analyticsData.donations.length === 0) {
      // Return mock data structure if no real data
      return [
        { date: 'Mon', donations: 0, users: 0, pickups: 0 },
        { date: 'Tue', donations: 0, users: 0, pickups: 0 },
        { date: 'Wed', donations: 0, users: 0, pickups: 0 },
        { date: 'Thu', donations: 0, users: 0, pickups: 0 },
        { date: 'Fri', donations: 0, users: 0, pickups: 0 },
        { date: 'Sat', donations: 0, users: 0, pickups: 0 },
        { date: 'Sun', donations: 0, users: 0, pickups: 0 },
      ];
    }
    
    // Format real data
    return analyticsData.donations.slice(-7).map(item => ({
      date: formatDate(item._id, chartPeriod),
      donations: item.count || 0,
      quantity: item.totalQuantity || 0,
      users: analyticsData.users?.find(u => u._id === item._id)?.total || 0,
      pickups: analyticsData.pickups?.find(p => p._id === item._id)?.total || 0,
    }));
  };

  // Format date for display
  const formatDate = (dateString, period) => {
    if (!dateString) return 'N/A';
    
    if (period === "daily") {
      // Format as day number
      const parts = dateString.split('-');
      return parts.length > 2 ? parts[2] : dateString;
    } else if (period === "weekly") {
      // Format as week number
      const parts = dateString.split('-');
      return parts.length > 1 ? `Week ${parts[1]}` : dateString;
    } else {
      // Format as month
      const parts = dateString.split('-');
      if (parts.length > 1) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthIndex = parseInt(parts[1]) - 1;
        return `${monthNames[monthIndex]} ${parts[0]}`;
      }
      return dateString;
    }
  };

  // Prepare category distribution from top performers
  const prepareCategoryData = () => {
    if (!topPerformers?.topCategories || topPerformers.topCategories.length === 0) {
      return [
        { name: 'Bakery', value: 0, color: '#FF6B6B' },
        { name: 'Dairy', value: 0, color: '#4ECDC4' },
        { name: 'Cooked', value: 0, color: '#FFD166' },
      ];
    }
    
    const colors = ['#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0', '#118AB2', '#7209B7'];
    
    return topPerformers.topCategories.map((category, index) => ({
      name: category._id || 'Other',
      value: category.count || 0,
      color: colors[index % colors.length]
    }));
  };

  // Prepare donor performance data
  const prepareDonorData = () => {
    if (!topPerformers?.topDonors || topPerformers.topDonors.length === 0) {
      return [];
    }
    
    return topPerformers.topDonors.slice(0, 5).map((donor, index) => ({
      name: donor.name?.split(' ')[0] || `Donor ${index + 1}`,
      email: donor.email || 'N/A',
      donations: donor.totalDonations || 0,
      quantity: donor.totalQuantity || 0,
      successRate: donor.successRate || 0,
    }));
  };

  const chartData = prepareChartData();
  const categoryData = prepareCategoryData();
  const donorData = prepareDonorData();

  // Show error state
  if (fetchError && !dashboardData) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl shadow-xl p-8 text-center border border-emerald-100"
      >
        <div className="relative inline-block mb-6">
          <div className="w-24 h-24 bg-gradient-to-r from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center mx-auto">
            <FaExclamationTriangle className="w-12 h-12 text-emerald-500" />
          </div>
          <div className="absolute -top-2 -right-2 w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center animate-pulse">
            <span className="text-white font-bold">!</span>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">Connection Error</h3>
        <p className="text-gray-600 mb-4">{fetchError}</p>
        <div className="text-sm text-gray-500 mb-6">
          Make sure:
          <ul className="mt-2 space-y-1">
            <li>• You are logged in as an admin</li>
            <li>• Server is running on port 3000</li>
            <li>• Your token is valid</li>
          </ul>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 font-medium shadow-lg"
        >
          <FaSync className={refreshing ? "animate-spin" : ""} />
          Retry Connection
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8 lg:p-10">
      {/* Enhanced Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 shadow-xl mb-8"
      >
        <div className="absolute inset-0 bg-grid-white/10 bg-grid-16"></div>
        <div className="relative p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"
              >
                <FaRocket className="w-7 h-7 text-white" />
              </motion.div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  Admin Dashboard
                </h1>
                <p className="text-emerald-100">
                  Real-time insights and platform analytics
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 text-white bg-white/20 px-3 py-1.5 rounded-xl backdrop-blur-sm border border-white/30">
                <FaCalendarAlt />
                <span>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRefresh}
                disabled={refreshing || loading}
                className="flex items-center gap-2 px-3 py-1.5 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-all duration-300 disabled:opacity-50 font-medium shadow-lg"
              >
                <FaSync className={refreshing ? "animate-spin" : ""} />
                {refreshing ? "Refreshing..." : "Refresh"}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <AdminStatsCards
          stats={dashboardData?.summary}
          loading={loading}
        />
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl p-5 border border-emerald-100"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3 mb-4 sm:mb-0">
              <div className="p-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl">
                <FaChartPie className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Activity Trends</h2>
                <p className="text-gray-600 text-sm">Platform growth over time</p>
              </div>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1">
              {["daily", "weekly", "monthly"].map((period) => (
                <button
                  key={period}
                  onClick={() => handlePeriodChange(period)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                    chartPeriod === period
                      ? "bg-emerald-600 text-white shadow"
                      : "hover:bg-gray-200"
                  }`}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={12}
                />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                  formatter={(value, name) => {
                    const names = {
                      donations: "Donations",
                      users: "Users",
                      pickups: "Pickups",
                      quantity: "Quantity"
                    };
                    return [value, names[name] || name];
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="donations"
                  stackId="1"
                  stroke="#10B981"
                  fill="url(#colorDonations)"
                  strokeWidth={2}
                  name="Donations"
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stackId="2"
                  stroke="#3B82F6"
                  fill="url(#colorUsers)"
                  strokeWidth={2}
                  name="Users"
                />
                <defs>
                  <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-xl p-5 border border-emerald-100"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl">
              <FaLeaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Food Categories</h2>
              <p className="text-gray-600 text-sm">Distribution by type</p>
            </div>
          </div>
          
          <div className="h-72">
            {categoryData.length > 0 && categoryData.some(cat => cat.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [value, "Donations"]}
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.75rem",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <FaLeaf className="w-12 h-12 mx-auto mb-3" />
                  <p>No category data available</p>
                </div>
              </div>
            )}
          </div>
          
          {categoryData.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categoryData.map((category, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
                  <span className="text-sm text-gray-700">{category.name}</span>
                  <span className="text-sm font-semibold ml-auto">{category.value}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Top Donors Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden mb-8"
      >
        <div className="p-5 border-b border-emerald-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl">
              <FaStar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Top Donors</h2>
              <p className="text-gray-600 text-sm">Most active contributors</p>
            </div>
          </div>
        </div>
        
        <div className="p-5">
          {donorData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-emerald-100">
                    <th className="text-left py-2 px-4 text-gray-600 font-medium">Rank</th>
                    <th className="text-left py-2 px-4 text-gray-600 font-medium">Donor</th>
                    <th className="text-left py-2 px-4 text-gray-600 font-medium">Donations</th>
                    <th className="text-left py-2 px-4 text-gray-600 font-medium">Quantity</th>
                    <th className="text-left py-2 px-4 text-gray-600 font-medium">Success Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {donorData.map((donor, index) => (
                    <tr key={index} className="border-b border-emerald-50 hover:bg-emerald-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          index === 0 ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white' :
                          index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-white' :
                          index === 2 ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-r from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
                            <FaUser className="w-4 h-4 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{donor.name}</p>
                            <p className="text-sm text-gray-500">{donor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-800">{donor.donations}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-800">{donor.quantity}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full"
                              style={{ width: `${Math.min(donor.successRate || 0, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {donor.successRate ? `${donor.successRate.toFixed(1)}%` : '0%'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6">
              <FaUser className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No donor data available yet</p>
              <p className="text-gray-400 text-sm mt-1">Top donors will appear here as donations are made</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Recent Activity with Pagination */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-8"
      >
        <RecentActivity
          activities={paginatedActivities}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          onNextPage={handleNextPage}
          onPrevPage={handlePrevPage}
          itemsPerPage={itemsPerPage}
          totalItems={totalActivities}
        />
      </motion.div>

      {/* Platform Insights */}
      {dashboardData && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-5 text-white overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -translate-x-12 translate-y-12"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                    <FaShieldAlt className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Platform Insights</h3>
                    <p className="text-emerald-100">
                      Last updated: {dashboardData.timestamps?.generatedAt ? 
                        new Date(dashboardData.timestamps.generatedAt).toLocaleTimeString() : 
                        'Just now'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <div className="text-center">
                  <div className="text-sm text-emerald-200 mb-1">Response Time</div>
                  <div className="text-2xl font-bold flex items-center justify-center gap-2">
                    {dashboardData.summary?.avgResponseTime || '0h'}
                    <div className="text-sm px-2 py-1 bg-white/20 rounded-full">
                      hours
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-emerald-200 mb-1">Success Rate</div>
                  <div className="text-2xl font-bold flex items-center justify-center gap-2">
                    {dashboardData.summary?.successRate || '0%'}
                    <div className="text-sm px-2 py-1 bg-white/20 rounded-full">
                      %
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-emerald-200 mb-1">Food Saved</div>
                  <div className="text-2xl font-bold flex items-center justify-center gap-2">
                    {dashboardData.summary?.totalFoodSaved || '0 units'}
                    <FaLeaf className="text-green-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboardHome;