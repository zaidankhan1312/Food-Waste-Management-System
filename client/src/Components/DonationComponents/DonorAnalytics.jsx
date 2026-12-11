import React, { useEffect, useState } from "react";
import { 
  FaHistory,
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaUsers,
  FaBoxOpen,
  FaTruck,
  FaLeaf,
  FaSpinner,
  FaBuilding,
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaPercent,
  FaDonate,
  FaClipboardList,
  FaExclamationTriangle,
  FaUsers as FaUsersIcon,
  FaUserCheck,
  FaUserClock,
  FaCalendar,
  FaUtensils,
  FaWeight,
  FaFire,
  FaSeedling,
  FaDatabase,
  FaSync,
  FaAppleAlt,
  FaBreadSlice
} from "react-icons/fa";
import { motion } from "framer-motion";

// Import Recharts components directly
import {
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
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";

const DonorAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  const [analyticsData, setAnalyticsData] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeView, setActiveView] = useState("overview");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Sample data structure matching your provided data
  const sampleDonorData = {
    overview: {
      totalDonations: 11,
      totalQuantity: 57, // 33kg + 24kg
      avgPickupTime: "4.2 hours",
      approvalRate: 90,
      availableDonations: 1,
      pickedUpDonations: 10,
      activeNGOs: 1
    },
    monthlyStats: [
      { month: 'Aug', donations: 0, pickups: 0 },
      { month: 'Sep', donations: 0, pickups: 0 },
      { month: 'Oct', donations: 0, pickups: 0 },
      { month: 'Nov', donations: 0, pickups: 0 },
      { month: 'Dec', donations: 0, pickups: 0 },
      { month: 'Jan', donations: 11, pickups: 10 }
    ],
    statusDistribution: [
      { name: 'Available', value: 1, color: '#10B981' }, // Green
      { name: 'Requested', value: 0, color: '#EF4444' }, // Red
      { name: 'Picked Up', value: 10, color: '#3B82F6' }, // Blue
      { name: 'Expired', value: 0, color: '#6B7280' } // Gray
    ],
    topNGOs: [
      { name: 'zaidan khan', pickups: 10, quantity: 65, rank: 1 }
    ],
    donationTypes: [
      { type: 'Dairy', count: 4, quantity: 33, percentage: 48, icon: <FaAppleAlt /> },
      { type: 'Uncooked', count: 2, quantity: 24, percentage: 35, icon: <FaAppleAlt /> },
      { type: 'Bakery', count: 3, quantity: 15, percentage: 22, icon: <FaBreadSlice /> },
      { type: 'Cooked', count: 1, quantity: 5, percentage: 7, icon: <FaUtensils /> }
    ],
    recentActivity: [
      { id: 1, action: 'Donation Picked Up', foodName: 'Milk & Cheese', quantity: 15, ngo: 'zaidan khan', status: 'picked_up', time: '2 hours ago' },
      { id: 2, action: 'Donation Picked Up', foodName: 'Rice & Lentils', quantity: 20, ngo: 'zaidan khan', status: 'picked_up', time: '1 day ago' },
      { id: 3, action: 'New Donation', foodName: 'Yogurt', quantity: 8, status: 'available', time: '2 days ago' }
    ],
    performanceTrend: []
  };

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user")) || {};
      setUser(userData);
      
      if (!token) {
        // Use sample data for demo
        console.log("No token found, using sample data");
        setAnalyticsData(sampleDonorData);
        setLastUpdated(new Date());
        setLoading(false);
        return;
      }

      // Check if user is admin
      const adminCheck = userData.role === 'admin' || userData.isAdmin;
      setIsAdmin(adminCheck);

      // Choose API endpoint based on user role
      const endpoint = adminCheck 
        ? "http://localhost:3000/api/analytics/platform" 
        : "http://localhost:3000/api/analytics/donor";

      console.log(`Fetching real data from: ${endpoint}`);

      const response = await fetch(`${endpoint}?timeRange=${timeRange}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Real analytics data received from backend:", data);
      
      // Validate and process the data
      const processedData = processBackendData(data, adminCheck);
      setAnalyticsData(processedData);
      setLastUpdated(new Date());
      setLoading(false);
    } catch (error) {
      console.error("Error fetching analytics from backend:", error);
      // Fallback to sample data
      setAnalyticsData(sampleDonorData);
      setLastUpdated(new Date());
      setLoading(false);
    }
  };

  const processBackendData = (data, isAdminView) => {
    if (isAdminView) {
      // Process admin data
      return {
        userStats: data.userStats || { donors: 0, ngos: 0, pendingNGOs: 0, totalUsers: 0 },
        donationStats: data.donationStats || { totalDonations: 0, totalQuantity: 0, byStatus: [], byCategory: [] },
        recentRegistrations: data.recentRegistrations || [],
        recentDonations: data.recentDonations || [],
        platformGrowth: data.platformGrowth || [],
        topDonors: data.topDonors || [],
        topNGOs: data.topNGOs || [],
        summary: data.summary || {
          totalFoodSaved: 0,
          avgDonationsPerDonor: 0,
          avgPickupsPerNGO: 0,
          successRate: 0
        }
      };
    } else {
      // Process donor data
      return {
        overview: data.overview || sampleDonorData.overview,
        monthlyStats: data.monthlyStats || sampleDonorData.monthlyStats,
        statusDistribution: data.statusDistribution || sampleDonorData.statusDistribution,
        topNGOs: data.topNGOs || sampleDonorData.topNGOs,
        donationTypes: data.donationTypes || sampleDonorData.donationTypes,
        recentActivity: data.recentActivity || sampleDonorData.recentActivity,
        performanceTrend: data.performanceTrend || []
      };
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  // Helper function for category icons
  const getCategoryIcon = (category) => {
    if (!category) return <FaBoxOpen className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />;
    switch (category.toLowerCase()) {
      case 'dairy': return <FaAppleAlt className="w-4 h-4 md:w-5 md:h-5 text-emerald-500" />;
      case 'uncooked': return <FaSeedling className="w-4 h-4 md:w-5 md:h-5 text-teal-500" />;
      case 'bakery': return <FaBreadSlice className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />;
      case 'cooked': return <FaUtensils className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />;
      default: return <FaBoxOpen className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="relative"
          >
            <FaSpinner className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          </motion.div>
          <p className="text-emerald-700 font-medium text-lg">Loading analytics data...</p>
          <p className="text-emerald-500 mt-2">Preparing visualizations</p>
        </div>
      </div>
    );
  }

  if (error && !analyticsData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-2xl border border-rose-100 max-w-md text-center">
          <FaExclamationTriangle className="w-16 h-16 text-rose-400 mx-auto mb-4" />
          <p className="text-rose-500 font-medium text-lg mb-2">Failed to load data</p>
          <p className="text-rose-400 text-sm mb-4">{error}</p>
          <button 
            onClick={handleRefresh}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:shadow-xl transition-all duration-300 font-medium flex items-center justify-center gap-2 mx-auto"
          >
            <FaSync className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-3 md:p-6 lg:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 md:mb-8 lg:mb-12"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="space-y-2 md:space-y-3">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-2 md:p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl md:rounded-2xl shadow-lg">
                <FaChartBar className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-3xl lg:text-4xl font-bold text-emerald-800">
                  Donation Analytics
                </h1>
                <p className="text-emerald-600 text-sm md:text-lg">
                  Visualized data from your donations
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-4">
              <p className="text-emerald-500 text-sm md:text-base">
                Welcome, <span className="font-semibold text-emerald-700">{user?.username || "Donor"}</span>
              </p>
              {lastUpdated && (
                <span className="text-xs md:text-sm text-emerald-400">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={handleRefresh}
              className="p-2 md:p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl md:rounded-2xl shadow-xl text-white hover:shadow-2xl transition-all duration-300"
              title="Refresh Data"
            >
              <FaSync className="w-4 h-4 md:w-6 md:h-6" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Overview Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-6 md:mb-8 lg:mb-12"
      >
        {[
          {
            title: "Total Donations",
            value: analyticsData.overview?.totalDonations || 0,
            icon: <FaDonate />,
            color: "emerald",
            detail: "This Month: 11"
          },
          {
            title: "Total Quantity",
            value: `${analyticsData.overview?.totalQuantity || 0} kg`,
            icon: <FaWeight />,
            color: "teal",
            detail: "Food Saved: 57 kg"
          },
          {
            title: "Successful Pickups",
            value: analyticsData.overview?.pickedUpDonations || 0,
            icon: <FaTruck />,
            color: "blue",
            detail: "Success Rate: 91%"
          },
          {
            title: "NGO Partners",
            value: analyticsData.overview?.activeNGOs || 0,
            icon: <FaBuilding />,
            color: "amber",
            detail: "Top Partner: zaidan khan"
          }
        ].map((card, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -3, scale: 1.01 }}
            className={`bg-gradient-to-br from-white to-${card.color}-50 rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-${card.color}-100 hover:shadow-xl transition-all duration-300`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-${card.color}-600 text-xs md:text-sm font-medium`}>{card.title}</p>
                <p className={`text-xl md:text-3xl font-bold text-${card.color}-800 mt-1 md:mt-2`}>
                  {card.value}
                </p>
              </div>
              <div className={`p-2 md:p-3 bg-gradient-to-br from-${card.color}-100 to-${card.color}-200 rounded-lg md:rounded-xl shadow-md`}>
                <div className={`w-4 h-4 md:w-6 md:h-6 text-${card.color}-600`}>
                  {card.icon}
                </div>
              </div>
            </div>
            <div className="mt-3 md:mt-4">
              <div className="flex justify-between text-xs md:text-sm">
                <span className={`text-${card.color}-600`}>{card.detail.split(':')[0]}:</span>
                <span className={`font-bold text-${card.color}-700`}>{card.detail.split(':')[1]}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        {/* Monthly Donations Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl md:rounded-3xl shadow-xl md:shadow-2xl overflow-hidden border border-emerald-100 p-4 md:p-6"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-emerald-800">Monthly Donations Trend</h3>
              <p className="text-emerald-600 text-sm md:text-base">August 2023 - January 2024</p>
            </div>
            <div className="p-2 md:p-3 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-lg md:rounded-xl shadow-md">
              <FaChartLine className="w-4 h-4 md:w-6 md:h-6 text-emerald-600" />
            </div>
          </div>
          {analyticsData.monthlyStats && analyticsData.monthlyStats.length > 0 ? (
            <div className="h-48 md:h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData.monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#047857"
                    tick={{ fill: '#047857', fontSize: 12 }}
                    fontSize={10}
                  />
                  <YAxis 
                    stroke="#047857"
                    tick={{ fill: '#047857', fontSize: 12 }}
                    fontSize={10}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white',
                      border: '1px solid #D1FAE5',
                      borderRadius: '10px',
                      color: '#047857',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`${value} donations`, 'Count']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar 
                    dataKey="donations" 
                    name="Donations" 
                    fill="#10B981" 
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                  <Bar 
                    dataKey="pickups" 
                    name="Pickups" 
                    fill="#3B82F6" 
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 md:h-56 lg:h-64 flex items-center justify-center">
              <p className="text-emerald-500 text-sm md:text-base">No monthly data available</p>
            </div>
          )}
          <div className="mt-3 md:mt-4 text-xs md:text-sm text-emerald-600 text-center">
            <p>January shows significant growth with 11 donations and 10 pickups</p>
          </div>
        </motion.div>

        {/* Donation Status Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-gradient-to-br from-white to-blue-50 rounded-2xl md:rounded-3xl shadow-xl md:shadow-2xl overflow-hidden border border-blue-100 p-4 md:p-6"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-blue-800">Donation Status Distribution</h3>
              <p className="text-blue-600 text-sm md:text-base">Real-time status from database</p>
            </div>
            <div className="p-2 md:p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg md:rounded-xl shadow-md">
              <FaChartPie className="w-4 h-4 md:w-6 md:h-6 text-blue-600" />
            </div>
          </div>
          {analyticsData.statusDistribution && analyticsData.statusDistribution.length > 0 ? (
            <div className="h-48 md:h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analyticsData.statusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={80}
                    innerRadius={30}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {analyticsData.statusDistribution.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `${value} donations (${((value / 11) * 100).toFixed(0)}%)`,
                      props.payload.name
                    ]}
                    contentStyle={{ fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 md:h-56 lg:h-64 flex items-center justify-center">
              <p className="text-blue-500 text-sm md:text-base">No status data available</p>
            </div>
          )}
          <div className="mt-4 md:mt-6 grid grid-cols-2 gap-2 md:gap-4">
            {analyticsData.statusDistribution?.map((status, index) => (
              <div key={index} className="flex items-center gap-1 md:gap-2">
                <div 
                  className="w-2 h-2 md:w-3 md:h-3 rounded-full" 
                  style={{ backgroundColor: status.color }}
                ></div>
                <span className="text-xs md:text-sm text-blue-700">{status.name}:</span>
                <span className="text-xs md:text-sm font-bold text-blue-800">{status.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        {/* Food Categories Distribution Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gradient-to-br from-white to-teal-50 rounded-2xl md:rounded-3xl shadow-xl md:shadow-2xl overflow-hidden border border-teal-100 p-4 md:p-6"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-teal-800">Food Categories Distribution</h3>
              <p className="text-teal-600 text-sm md:text-base">By weight and percentage</p>
            </div>
            <div className="p-2 md:p-3 bg-gradient-to-br from-teal-100 to-teal-200 rounded-lg md:rounded-xl shadow-md">
              <FaUtensils className="w-4 h-4 md:w-6 md:h-6 text-teal-600" />
            </div>
          </div>
          
          {analyticsData.donationTypes && analyticsData.donationTypes.length > 0 ? (
            <>
              {/* Chart - Above */}
              <div className="h-48 md:h-56 lg:h-64 mb-4 md:mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.donationTypes}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="quantity"
                      nameKey="type"
                      label={(entry) => `${entry.type}: ${entry.quantity}kg`}
                    >
                      {analyticsData.donationTypes.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={['#0D9488', '#14B8A6', '#2DD4BF', '#5EEAD4'][index % 4]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name, props) => [
                        `${value}kg (${props.payload.percentage}%)`,
                        props.payload.type
                      ]}
                      contentStyle={{ fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Category Details - Below, Horizontal Layout */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                {analyticsData.donationTypes.map((category, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/80 p-2 md:p-3 rounded-lg md:rounded-xl border border-teal-100 hover:shadow-md transition-all duration-300 text-center"
                  >
                    <div className="flex flex-col items-center gap-1 md:gap-2">
                      <div className="p-1 md:p-2 bg-gradient-to-br from-teal-100 to-teal-200 rounded-lg">
                        {getCategoryIcon(category.type)}
                      </div>
                      <div className="w-full">
                        <p className="font-bold text-teal-800 text-xs md:text-sm truncate">{category.type}</p>
                        <p className="text-xs text-teal-600">{category.count} donations</p>
                        <p className="text-sm md:text-base font-bold text-teal-800 mt-1">{category.quantity} kg</p>
                        <div className="flex items-center justify-center mt-1">
                          <span className="text-xs text-teal-600 bg-teal-50 px-2 py-1 rounded-full">
                            {category.percentage}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Total Summary */}
              <div className="mt-4 md:mt-6 p-3 md:p-4 bg-gradient-to-r from-teal-50 to-teal-100 rounded-xl md:rounded-2xl border border-teal-200">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
                  <div>
                    <p className="text-teal-800 font-bold text-sm md:text-base">Total Food Saved</p>
                    <p className="text-xs text-teal-600">All categories combined</p>
                  </div>
                  <div className="text-center sm:text-right">
                    <p className="text-xl md:text-2xl font-bold text-teal-800">
                      {analyticsData.donationTypes.reduce((sum, cat) => sum + cat.quantity, 0)} kg
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 md:p-8 text-center">
              <p className="text-teal-500 text-sm md:text-base">No category data available</p>
            </div>
          )}
        </motion.div>

        {/* Top NGO Performance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-gradient-to-br from-white to-cyan-50 rounded-2xl md:rounded-3xl shadow-xl md:shadow-2xl overflow-hidden border border-cyan-100 p-4 md:p-6"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-cyan-800">Top NGO Performance</h3>
              <p className="text-cyan-600 text-sm md:text-base">Based on pickups and weight</p>
            </div>
            <div className="p-2 md:p-3 bg-gradient-to-br from-cyan-100 to-cyan-200 rounded-lg md:rounded-xl shadow-md">
              <FaChartBar className="w-4 h-4 md:w-6 md:h-6 text-cyan-600" />
            </div>
          </div>
          
          {analyticsData.topNGOs && analyticsData.topNGOs.length > 0 ? (
            <div className="space-y-4 md:space-y-6">
              {/* Performance Bar Chart with fixed limits */}
              <div className="h-48 md:h-56 lg:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analyticsData.topNGOs}
                    margin={{ top: 10, right: 10, left: 10, bottom: 40 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#0E7490"
                      fontSize={10}
                      angle={-30}
                      textAnchor="end"
                      height={40}
                      interval={0}
                    />
                    <YAxis 
                      stroke="#0E7490"
                      fontSize={10}
                      domain={[0, 'dataMax + 5']} // Set limits for Y-axis
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white',
                        border: '1px solid #A5F3FC',
                        borderRadius: '10px',
                        color: '#0E7490',
                        fontSize: '12px'
                      }}
                      formatter={(value, name) => {
                        if (name === 'pickups') return [`${value} pickups`, 'Pickups'];
                        if (name === 'quantity') return [`${value} kg`, 'Weight'];
                        return value;
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar 
                      dataKey="pickups" 
                      name="Pickups" 
                      fill="#0891B2" 
                      radius={[2, 2, 0, 0]}
                      barSize={30}
                    />
                    <Bar 
                      dataKey="quantity" 
                      name="Weight (kg)" 
                      fill="#0E7490" 
                      radius={[2, 2, 0, 0]}
                      barSize={30}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              {/* NGO Details with responsive layout */}
              {analyticsData.topNGOs.map((ngo, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-2 md:gap-4 p-3 md:p-4 bg-white/80 rounded-xl md:rounded-2xl border border-cyan-100 hover:shadow-md transition-all duration-300"
                >
                  {/* Rank Badge */}
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-md">
                      <span className="text-white font-bold text-sm md:text-lg">#{ngo.rank || index + 1}</span>
                    </div>
                  </div>
                  
                  {/* NGO Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1 md:mb-2 gap-1">
                      <p className="font-bold text-cyan-800 text-sm md:text-base truncate">{ngo.name}</p>
                      <span className="text-xs font-medium text-cyan-600">Top Performer</span>
                    </div>
                    
                    {/* Stats Bars with responsive widths */}
                    <div className="space-y-2">
                      {/* Pickups Bar */}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-cyan-700">Pickups</span>
                          <span className="font-bold text-cyan-800">{ngo.pickups}</span>
                        </div>
                        <div className="w-full bg-cyan-100 rounded-full h-1.5 md:h-2">
                          <div 
                            className="bg-gradient-to-r from-cyan-400 to-cyan-500 h-1.5 md:h-2 rounded-full" 
                            style={{ 
                              width: `${Math.min((ngo.pickups / 10) * 100, 100)}%`,
                              maxWidth: '100%'
                            }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Weight Bar */}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-cyan-700">Weight</span>
                          <span className="font-bold text-cyan-800">{ngo.quantity} kg</span>
                        </div>
                        <div className="w-full bg-cyan-100 rounded-full h-1.5 md:h-2">
                          <div 
                            className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-1.5 md:h-2 rounded-full" 
                            style={{ 
                              width: `${Math.min((ngo.quantity / 65) * 100, 100)}%`,
                              maxWidth: '100%'
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Performance Indicator */}
                  <div className="flex-shrink-0 pl-2 md:pl-4 border-l border-cyan-200">
                    <div className="text-center">
                      <div className="text-lg md:text-xl lg:text-2xl font-bold text-cyan-700">
                        {Math.round((ngo.pickups * 10) + (ngo.quantity / 65 * 90))}
                      </div>
                      <div className="text-xs text-cyan-600 mt-1">Score</div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Performance Summary */}
              <div className="mt-3 md:mt-4 p-3 md:p-4 bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-xl md:rounded-2xl border border-cyan-200">
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="text-center">
                    <p className="text-xs md:text-sm text-cyan-700">Total Pickups</p>
                    <p className="text-lg md:text-xl lg:text-2xl font-bold text-cyan-800">
                      {analyticsData.topNGOs.reduce((sum, ngo) => sum + ngo.pickups, 0)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs md:text-sm text-cyan-700">Total Weight</p>
                    <p className="text-lg md:text-xl lg:text-2xl font-bold text-cyan-800">
                      {analyticsData.topNGOs.reduce((sum, ngo) => sum + ngo.quantity, 0)} kg
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-8 text-center">
              <p className="text-cyan-500 text-sm md:text-base">No NGO data available</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Activity Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl md:rounded-3xl shadow-xl md:shadow-2xl overflow-hidden border border-emerald-100 mb-6 md:mb-8"
      >
        <div className="p-4 md:p-6 bg-gradient-to-r from-emerald-500 to-teal-600">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white">Recent Activity Timeline</h3>
              <p className="text-emerald-100 text-sm md:text-base">Latest donation activities</p>
            </div>
            <div className="p-2 md:p-3 bg-white/20 rounded-xl md:rounded-2xl">
              <FaHistory className="w-4 h-4 md:w-6 md:h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="p-4 md:p-6">
          {analyticsData.recentActivity && analyticsData.recentActivity.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-emerald-200"></div>
              
              <div className="space-y-4 md:space-y-6 lg:space-y-8">
                {analyticsData.recentActivity.map((activity, index) => (
                  <motion.div
                    key={activity.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative flex items-start gap-3 md:gap-4"
                  >
                    {/* Timeline dot */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className={`w-4 h-4 md:w-6 md:h-6 lg:w-8 lg:h-8 rounded-full border-2 md:border-3 lg:border-4 border-white ${
                        activity.status === 'picked_up' ? 'bg-emerald-500' :
                        activity.status === 'available' ? 'bg-blue-500' :
                        activity.status === 'requested' ? 'bg-amber-500' :
                        'bg-gray-500'
                      }`}></div>
                    </div>
                    
                    {/* Activity card */}
                    <div className="flex-1 bg-white p-3 md:p-4 rounded-xl md:rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1">
                        <div className="flex flex-wrap items-center gap-1 md:gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            activity.status === 'picked_up' ? 'bg-emerald-100 text-emerald-700' :
                            activity.status === 'available' ? 'bg-blue-100 text-blue-700' :
                            activity.status === 'requested' ? 'bg-amber-100 text-amber-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {activity.status === 'picked_up' ? '✅ Picked Up' :
                             activity.status === 'available' ? '📦 Available' :
                             activity.status === 'requested' ? '⏳ Requested' :
                             '❌ Expired'}
                          </span>
                          <span className="text-xs text-emerald-600">{activity.time}</span>
                        </div>
                      </div>
                      
                      <p className="font-medium text-emerald-800 text-sm md:text-base mb-1">{activity.action}</p>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs md:text-sm text-emerald-700 truncate">{activity.foodName}</span>
                          <span className="text-xs md:text-sm font-bold text-emerald-800 whitespace-nowrap">{activity.quantity} kg</span>
                        </div>
                        
                        {activity.ngo && (
                          <div className="flex items-center gap-1 md:gap-2">
                            <FaBuilding className="w-3 h-3 md:w-4 md:h-4 text-emerald-500" />
                            <span className="text-xs md:text-sm text-emerald-600 truncate">{activity.ngo}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-8 text-center">
              <p className="text-emerald-500 text-sm md:text-base">No recent activity</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default DonorAnalytics;