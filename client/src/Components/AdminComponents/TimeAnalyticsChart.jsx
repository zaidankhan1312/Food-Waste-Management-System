import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { 
  FaChartLine, 
  FaCalendarAlt, 
  FaFilter,
  FaSync,
  FaDonate,
  FaUsers,
  FaTruck,
  FaDownload,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationTriangle
} from "react-icons/fa";
import { motion } from "framer-motion";
import { 
  ComposedChart,
  Bar,
  Line,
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

// Memoized components to prevent unnecessary re-renders
const SummaryCard = React.memo(({ icon: Icon, title, subtitle, value, subvalue, gradientFrom, gradientTo, iconColor }) => (
  <div className={`bg-gradient-to-br from-${gradientFrom}-50 to-white rounded-xl shadow-md p-5 border border-${gradientFrom}-100`}>
    <div className="flex items-center gap-3 mb-3">
      <div className={`p-2 bg-${gradientFrom}-100 rounded-lg`}>
        <Icon className={`w-5 h-5 text-${gradientFrom}-600`} />
      </div>
      <div>
        <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
    <div className="text-2xl font-bold text-gray-800 mb-1">
      {value}
    </div>
    <p className="text-xs text-gray-500">
      {subvalue}
    </p>
  </div>
));

const TimeAnalyticsChart = () => {
  const [period, setPeriod] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [analyticsData, setAnalyticsData] = useState({
    donations: [],
    users: [],
    pickups: [],
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Memoized fetch function
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      
      if (!token) {
        setError("No authentication token found. Please login again.");
        setLoading(false);
        return;
      }

      const response = await axios.get(
        `http://localhost:3000/api/admin/dashboard/analytics?period=${period}`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        }
      );

      if (response.data.success) {
        setAnalyticsData(response.data.data);
      } else {
        setError(response.data.message || "Failed to fetch analytics data");
      }
    } catch (err) {
      console.error("Error fetching analytics:", err);
      if (err.response) {
        setError(`Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`);
      } else if (err.request) {
        setError("No response from server. Check your connection.");
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAnalytics();
  }, [fetchAnalytics]);

  const handlePeriodChange = useCallback((newPeriod) => {
    setPeriod(newPeriod);
    setCurrentPage(1);
  }, []);

  // Optimized data preparation with useMemo
  const combinedData = useMemo(() => {
    if (!analyticsData.donations || !analyticsData.users || !analyticsData.pickups) {
      return [];
    }

    // Create maps more efficiently
    const donationsMap = new Map();
    const usersMap = new Map();
    const pickupsMap = new Map();

    // Batch process data
    analyticsData.donations.forEach(item => {
      donationsMap.set(item._id, { donations: item.count, quantity: item.totalQuantity || 0 });
    });

    analyticsData.users.forEach(item => {
      usersMap.set(item._id, { users: item.total, donors: item.donors, ngos: item.ngos });
    });

    analyticsData.pickups.forEach(item => {
      pickupsMap.set(item._id, { 
        pickups: item.total, 
        completed: item.completed || 0, 
        pending: item.pending || 0 
      });
    });

    // Get all unique dates efficiently
    const allDates = new Set([
      ...donationsMap.keys(),
      ...usersMap.keys(),
      ...pickupsMap.keys()
    ]);

  // Format date helper - Fix for weekly format
const formatDateLabel = (dateStr) => {
  if (!dateStr) return dateStr;
  
  if (period === "daily") {
    const parts = dateStr.split('-');
    if (parts.length >= 3) {
      return `${parts[1]}/${parts[2]}`;
    }
    return dateStr;
  } else if (period === "weekly") {
    // Handle format like "2024-W01"
    const parts = dateStr.split('-W');
    if (parts.length === 2) {
      return `Week ${parseInt(parts[1])}`;
    }
    return dateStr;
  } else {
    // Monthly format - "2024-01"
    const parts = dateStr.split('-');
    if (parts.length === 2) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIndex = parseInt(parts[1]) - 1;
      return `${monthNames[monthIndex]} ${parts[0]}`;
    }
    return dateStr;
  }
};

    // Convert Set to sorted array and map in one pass
    return Array.from(allDates)
      .sort()
      .map(date => ({
        date: formatDateLabel(date),
        originalDate: date,
        donations: donationsMap.get(date)?.donations || 0,
        quantity: donationsMap.get(date)?.quantity || 0,
        users: usersMap.get(date)?.users || 0,
        donors: usersMap.get(date)?.donors || 0,
        ngos: usersMap.get(date)?.ngos || 0,
        pickups: pickupsMap.get(date)?.pickups || 0,
        completed: pickupsMap.get(date)?.completed || 0,
        pending: pickupsMap.get(date)?.pending || 0,
      }));
  }, [analyticsData, period]);

  // Optimized user distribution data
  const userDistributionData = useMemo(() => {
    if (!analyticsData.users || analyticsData.users.length === 0) {
      return [];
    }
    
    let totalUsers = 0;
    let totalDonors = 0;
    let totalNGOs = 0;
    
    // Single pass through users data
    for (const item of analyticsData.users) {
      totalUsers += item.total || 0;
      totalDonors += item.donors || 0;
      totalNGOs += item.ngos || 0;
    }
    
    return [
      { name: 'Donors', value: totalDonors, color: '#10B981' },
      { name: 'NGOs', value: totalNGOs, color: '#3B82F6' },
      { name: 'Others', value: Math.max(0, totalUsers - totalDonors - totalNGOs), color: '#8B5CF6' },
    ];
  }, [analyticsData.users]);

  // Optimized summary statistics
  const summaryStats = useMemo(() => {
    const donations = analyticsData.donations || [];
    const users = analyticsData.users || [];
    const pickups = analyticsData.pickups || [];
    
    let totalDonations = 0;
    let totalQuantity = 0;
    let totalUsers = 0;
    let totalPickups = 0;
    let totalCompleted = 0;
    
    // Process donations
    for (const item of donations) {
      totalDonations += item.count || 0;
      totalQuantity += item.totalQuantity || 0;
    }
    
    // Process users
    for (const item of users) {
      totalUsers += item.total || 0;
    }
    
    // Process pickups
    for (const item of pickups) {
      totalPickups += item.total || 0;
      totalCompleted += item.completed || 0;
    }
    
    return {
      totalDonations,
      totalQuantity,
      totalUsers,
      totalPickups,
      avgDonations: donations.length > 0 ? (totalDonations / donations.length).toFixed(1) : 0,
      avgPickupCompletion: totalPickups > 0 ? ((totalCompleted / totalPickups) * 100).toFixed(1) : 0,
    };
  }, [analyticsData]);

  // Memoized pagination data
  const { currentData, totalPages } = useMemo(() => {
    const totalPages = Math.ceil(combinedData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = combinedData.slice(startIndex, endIndex);
    
    return { currentData, totalPages };
  }, [combinedData, currentPage, itemsPerPage]);

  // Memoized table data slices
  const donationsSlice = useMemo(() => 
    analyticsData.donations?.slice(0, 8) || [], 
    [analyticsData.donations]
  );
  
  const usersSlice = useMemo(() => 
    analyticsData.users?.slice(0, 8) || [], 
    [analyticsData.users]
  );
  
  const pickupsSlice = useMemo(() => 
    analyticsData.pickups?.slice(0, 8) || [], 
    [analyticsData.pickups]
  );

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-white to-emerald-50 rounded-xl shadow-md p-6 text-center border border-emerald-100"
      >
        <div className="relative inline-block mb-4">
          <div className="w-20 h-20 bg-gradient-to-r from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center mx-auto">
            <FaExclamationTriangle className="w-10 h-10 text-emerald-500" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Analytics Error</h3>
        <p className="text-gray-600 mb-4 text-sm">{error}</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 font-medium shadow-md text-sm"
        >
          <FaSync className={refreshing ? "animate-spin" : ""} />
          Retry
        </motion.button>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100 animate-pulse">
          <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-80 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Enhanced Controls */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <div className="p-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg">
              <FaChartLine className="w-5 h-5 text-white" />
            </div>
            Advanced Analytics Dashboard
          </h1>
          <p className="text-gray-500 text-sm">
            Deep insights into platform performance and growth patterns
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <FaCalendarAlt className="w-3 h-3" />
            <span className="font-medium">Time Period:</span>
          </div>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {["daily", "weekly", "monthly"].map((p) => (
              <motion.button
                key={p}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePeriodChange(p)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  period === p
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow"
                    : "hover:bg-gray-200"
                }`}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </motion.button>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 disabled:opacity-50 font-medium shadow text-sm"
          >
            <FaSync className={refreshing ? "animate-spin" : ""} size={12} />
            Refresh
          </motion.button>
        </div>
      </motion.div>

      {/* Summary Stats Cards - Using memoized components */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <SummaryCard
          icon={FaDonate}
          title="Total Donations"
          subtitle="Across period"
          value={summaryStats.totalDonations}
          subvalue={`${summaryStats.totalQuantity.toLocaleString()} units total`}
          gradientFrom="blue"
          iconColor="blue"
        />
        
        <SummaryCard
          icon={FaUsers}
          title="User Growth"
          subtitle="New registrations"
          value={summaryStats.totalUsers}
          subvalue={`Average per period: ${summaryStats.avgDonations}`}
          gradientFrom="purple"
          iconColor="purple"
        />
        
        <SummaryCard
          icon={FaTruck}
          title="Pickup Efficiency"
          subtitle="Request completion"
          value={summaryStats.totalPickups}
          subvalue={`${summaryStats.avgPickupCompletion}% completion rate`}
          gradientFrom="green"
          iconColor="green"
        />
        
        <SummaryCard
          icon={FaChartLine}
          title="Data Points"
          subtitle="Records analyzed"
          value={combinedData.length}
          subvalue={`${period} intervals tracked`}
          gradientFrom="orange"
          iconColor="orange"
        />
      </motion.div>

      {/* Main Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Combined Trends Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-white rounded-xl shadow-md p-5 border border-gray-100"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
            <div className="flex items-center gap-2 mb-3 sm:mb-0">
              <div className="p-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg">
                <FaChartLine className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Combined Activity Trends</h2>
                <p className="text-gray-500 text-xs">Donations, Users & Pickups over time</p>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              Showing {Math.min(currentData.length, 1)}-{Math.min(currentData.length, combinedData.length)} of {combinedData.length} periods
            </div>
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={currentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={11}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    boxShadow: "0 2px 4px -1px rgba(0, 0, 0, 0.1)",
                    fontSize: "11px"
                  }}
                  formatter={(value, name) => {
                    const names = {
                      donations: "Donations",
                      users: "Users",
                      pickups: "Pickups",
                      quantity: "Quantity",
                      donors: "Donors",
                      ngos: "NGOs",
                      completed: "Completed",
                      pending: "Pending"
                    };
                    return [value, names[name] || name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar 
                  yAxisId="left"
                  dataKey="donations" 
                  fill="#10B981" 
                  name="Donations"
                  radius={[4, 4, 0, 0]}
                  opacity={0.8}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  name="Users"
                  dot={{ r: 3 }}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="pickups" 
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                  name="Pickups"
                  dot={{ r: 3 }}
                  strokeDasharray="5 5"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaChevronLeft size={12} />
                Previous
              </button>
              <div className="text-xs text-gray-600">
                Page {currentPage} of {totalPages}
              </div>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <FaChevronRight size={12} />
              </button>
            </div>
          )}
        </motion.div>

        {/* User Distribution Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-md p-5 border border-gray-100"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg">
              <FaUsers className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">User Distribution</h2>
              <p className="text-gray-500 text-xs">Role breakdown</p>
            </div>
          </div>
          
          <div className="h-60">
            {userDistributionData.length > 0 && userDistributionData.some(item => item.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    outerRadius={70}
                    innerRadius={35}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {userDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [value, "Users"]}
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      fontSize: "11px"
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <FaUsers className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm">No user distribution data</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Distribution Details */}
          {userDistributionData.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {userDistributionData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-1.5 bg-gray-50 rounded-md">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-medium text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Detailed Data Tables - Using memoized slices */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Donations Table */}
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-1.5 text-sm">
              <FaDonate className="w-4 h-4 text-emerald-500" />
              Donations by Period
            </h3>
            <span className="text-xs font-medium px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">
              {donationsSlice.length} periods
            </span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {donationsSlice.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{item._id}</p>
                  <p className="text-xs text-gray-500">{item.totalQuantity || 0} units</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800 text-sm">{item.count}</p>
                  <p className="text-xs text-gray-500">donations</p>
                </div>
              </div>
            ))}
            {donationsSlice.length === 0 && (
              <p className="text-center text-gray-500 py-4 text-sm">No donation data available</p>
            )}
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-1.5 text-sm">
              <FaUsers className="w-4 h-4 text-purple-500" />
              User Registrations
            </h3>
            <span className="text-xs font-medium px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
              {usersSlice.length} periods
            </span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {usersSlice.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{item._id}</p>
                  <p className="text-xs text-gray-500">User growth</p>
                </div>
                <div className="text-right">
                  <div className="flex gap-1">
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                      {item.total || 0} total
                    </span>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                      {item.donors || 0} donors
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{item.ngos || 0} NGOs</p>
                </div>
              </div>
            ))}
            {usersSlice.length === 0 && (
              <p className="text-center text-gray-500 py-4 text-sm">No user data available</p>
            )}
          </div>
        </div>

        {/* Pickups Table */}
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-1.5 text-sm">
              <FaTruck className="w-4 h-4 text-emerald-500" />
              Pickup Performance
            </h3>
            <span className="text-xs font-medium px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">
              {pickupsSlice.length} periods
            </span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {pickupsSlice.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{item._id}</p>
                  <p className="text-xs text-gray-500">Pickup requests</p>
                </div>
                <div className="text-right">
                  <div className="flex gap-1">
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                      {item.completed || 0} done
                    </span>
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                      {item.pending || 0} pending
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{item.total || 0} total</p>
                </div>
              </div>
            ))}
            {pickupsSlice.length === 0 && (
              <p className="text-center text-gray-500 py-4 text-sm">No pickup data available</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Insights Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl shadow-md p-4 border border-emerald-100"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-gray-800 mb-1">Analytics Insights</h3>
            <p className="text-gray-500 text-xs">
              Data period: <span className="font-medium">{period.charAt(0).toUpperCase() + period.slice(1)}</span> • 
              Last updated: {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="text-xs text-gray-500">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span>Donations</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>Users</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span>Pickups</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TimeAnalyticsChart;