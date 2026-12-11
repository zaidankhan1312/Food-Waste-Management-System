import React, { useEffect, useState } from "react";
import { 
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaUsers,
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaBoxOpen,
  FaPercentage,
  FaHistory,
  FaSpinner,
  FaBuilding,
  FaUser,
  FaArrowUp,
  FaArrowDown,
  FaWeight,
  FaUtensils,
  FaFire,
  FaSeedling,
  FaSync,
  FaCalendar,
  FaAppleAlt,
  FaBreadSlice,
  FaExclamationTriangle,
  FaRecycle,
  FaHandsHelping,
  FaHeart,
  FaLeaf,
  FaShippingFast,
  FaClipboardCheck,
  FaBalanceScale,
  FaThumbsUp,
  FaAward,
  FaCrown,
  FaStar,
  FaRegStar,
  FaTrophy,
  FaMedal
} from "react-icons/fa";
import { motion } from "framer-motion";
import axios from "axios";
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
  Area,
  RadialBarChart,
  RadialBar,
  ComposedChart
} from "recharts";

const NGOAnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [quickStats, setQuickStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchAnalytics();
    fetchQuickStats();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user")) || {};
      setUser(userData);

      const response = await axios.get(`http://localhost:3000/api/analytics/ngo?timeRange=${timeRange}`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json" 
        }
      });

      console.log("NGO Analytics Data:", response.data);
      setAnalytics(response.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (error) {
      console.error("Error fetching NGO analytics:", error);
      setError("Failed to load analytics data. Please try again.");
      setAnalytics({
        overview: {
          totalPickupRequests: 0,
          totalAssignedDonations: 0,
          totalFoodReceived: 0,
          approvalRate: "0%",
          completionRate: "0%",
          avgResponseTime: "0 hours",
          activeDonors: 0,
          pendingRequests: 0,
          completedRequests: 0
        },
        monthlyStats: [],
        pickupStatusDistribution: [],
        donationStatusDistribution: [],
        topDonors: [],
        donationTypes: [],
        recentActivity: [],
        performanceTrend: []
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchQuickStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:3000/api/analytics/ngo/quick-stats", {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json" 
        }
      });
      console.log("NGO Quick Stats:", response.data);
      setQuickStats(response.data);
    } catch (error) {
      console.error("Error fetching quick stats:", error);
      setQuickStats({
        totalPickupRequests: 0,
        approvedRequests: 0,
        completedRequests: 0,
        pendingRequests: 0,
        rejectedRequests: 0,
        totalAssignedDonations: 0,
        totalFoodReceived: 0,
        activeDonors: 0
      });
    }
  };

  const handleRefresh = () => {
    fetchAnalytics();
    fetchQuickStats();
  };

  const formatNumber = (num) => {
    if (!num) return "0";
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'dairy': return <FaAppleAlt className="text-blue-400" />;
      case 'bakery': return <FaBreadSlice className="text-amber-400" />;
      case 'cooked': return <FaUtensils className="text-purple-400" />;
      case 'uncooked': return <FaSeedling className="text-green-400" />;
      case 'other': return <FaBoxOpen className="text-gray-400" />;
      default: return <FaBoxOpen className="text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'picked_up':
      case 'completed':
        return "bg-green-100 text-green-800";
      case 'pending':
      case 'requested':
        return "bg-yellow-100 text-yellow-800";
      case 'rejected':
      case 'expired':
        return "bg-red-100 text-red-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'picked_up':
      case 'completed':
        return <FaCheckCircle className="text-green-500" />;
      case 'pending':
      case 'requested':
        return <FaClock className="text-yellow-500" />;
      case 'rejected':
      case 'expired':
        return <FaExclamationTriangle className="text-red-500" />;
      default:
        return <FaBoxOpen className="text-blue-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex flex-col items-center justify-center p-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="relative mb-8"
        >
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-500 rounded-full"></div>
          <FaTruck className="w-8 h-8 text-emerald-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        </motion.div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-emerald-800 mb-2">Loading NGO Analytics</h2>
          <p className="text-emerald-600 text-sm">Crunching numbers for your food rescue operations...</p>
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-emerald-100 max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
            <FaExclamationTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-red-600 mb-2">Oops! Something went wrong</h3>
          <p className="text-red-400 text-sm mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 font-medium flex items-center justify-center gap-2 mx-auto text-sm"
          >
            <FaSync className="w-3 h-3" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      title: "Total Pickup Requests",
      value: quickStats?.totalPickupRequests || 0,
      icon: <FaTruck className="text-emerald-600" />,
      color: "from-emerald-500 to-teal-500",
      bgColor: "bg-gradient-to-br from-emerald-50 to-teal-50",
      borderColor: "border-emerald-200",
      trend: "+12%",
      trendUp: true
    },
    {
      title: "Food Received",
      value: `${formatNumber(quickStats?.totalFoodReceived || 0)} kg`,
      icon: <FaWeight className="text-emerald-600" />,
      color: "from-emerald-500 to-green-500",
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-50",
      borderColor: "border-emerald-200",
      trend: "+8%",
      trendUp: true
    },
    {
      title: "Active Donors",
      value: quickStats?.activeDonors || 0,
      icon: <FaUsers className="text-purple-600" />,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-gradient-to-br from-purple-50 to-pink-50",
      borderColor: "border-purple-200",
      trend: "+5%",
      trendUp: true
    },
    {
      title: "Completion Rate",
      value: analytics?.overview?.completionRate || "0%",
      icon: <FaPercentage className="text-amber-600" />,
      color: "from-amber-500 to-orange-500",
      bgColor: "bg-gradient-to-br from-amber-50 to-orange-50",
      borderColor: "border-amber-200",
      trend: "+3%",
      trendUp: true
    },
    {
      title: "Approved Requests",
      value: quickStats?.approvedRequests || 0,
      icon: <FaCheckCircle className="text-teal-600" />,
      color: "from-teal-500 to-cyan-500",
      bgColor: "bg-gradient-to-br from-teal-50 to-cyan-50",
      borderColor: "border-teal-200",
      trend: "+15%",
      trendUp: true
    },
    {
      title: "Avg Response Time",
      value: analytics?.overview?.avgResponseTime || "0h",
      icon: <FaClock className="text-indigo-600" />,
      color: "from-indigo-500 to-blue-500",
      bgColor: "bg-gradient-to-br from-indigo-50 to-blue-50",
      borderColor: "border-indigo-200",
      trend: "-2h",
      trendUp: false
    }
  ];

  const performanceIndicators = [
    {
      title: "Approval Rate",
      value: analytics?.overview?.approvalRate || "0%",
      icon: <FaThumbsUp className="text-green-600" />,
      progress: parseInt(analytics?.overview?.approvalRate) || 0,
      color: "green"
    },
    {
      title: "Donor Retention",
      value: "85%",
      icon: <FaHeart className="text-pink-600" />,
      progress: 85,
      color: "pink"
    },
    {
      title: "Food Saved",
      value: `${formatNumber(analytics?.overview?.totalFoodReceived || 0)} kg`,
      icon: <FaLeaf className="text-emerald-600" />,
      progress: Math.min(100, (quickStats?.totalFoodReceived || 0) / 1000 * 100),
      color: "emerald"
    },
    {
      title: "Operation Speed",
      value: analytics?.overview?.avgResponseTime || "0h",
      icon: <FaShippingFast className="text-blue-600" />,
      progress: 100 - Math.min(100, parseInt(analytics?.overview?.avgResponseTime) || 0),
      color: "blue"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg shadow-md">
                <FaChartBar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-emerald-800">
                  NGO Analytics Dashboard
                </h1>
                <p className="text-emerald-600 text-sm mt-0.5">
                  Track your food rescue impact & performance metrics
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 px-2 py-1 bg-emerald-100 rounded-lg">
                <FaBuilding className="w-3 h-3 text-emerald-600" />
                <span className="font-medium text-emerald-700 text-xs">
                  {user?.organizationName || user?.username || "NGO"}
                </span>
              </div>
              {lastUpdated && (
                <div className="flex items-center gap-1 px-2 py-1 bg-emerald-100 rounded-lg">
                  <FaCalendar className="w-3 h-3 text-emerald-600" />
                  <span className="text-xs text-emerald-700">
                    Updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-1.5 bg-white border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-emerald-700 font-medium text-sm"
            >
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </select>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRefresh}
              className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:shadow-md transition-all duration-300 font-medium flex items-center gap-1 text-sm"
            >
              <FaSync className="w-3 h-3" />
              <span className="hidden sm:inline">Refresh</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {statsCards.map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -2 }}
            className={`${stat.bgColor} border ${stat.borderColor} rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-300`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">{stat.title}</p>
                <p className="text-lg font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`p-1.5 bg-gradient-to-br ${stat.color} rounded-lg shadow-sm`}>
                {React.cloneElement(stat.icon, { className: "w-3 h-3 text-white" })}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {stat.trendUp ? (
                <FaArrowUp className="w-2 h-2 text-green-500" />
              ) : (
                <FaArrowDown className="w-2 h-2 text-red-500" />
              )}
              <span className={`text-xs font-medium ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                {stat.trend}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly Performance Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaChartLine className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Monthly Performance</h3>
                <p className="text-emerald-500 text-xs">Pickups, requests, and donations trend</p>
              </div>
            </div>
          </div>
          
          {analytics?.monthlyStats && analytics.monthlyStats.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={analytics.monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={10} />
                  <YAxis yAxisId="left" stroke="#6b7280" fontSize={10} />
                  <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '11px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar yAxisId="left" dataKey="pickupRequests" name="Pickup Requests" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar yAxisId="left" dataKey="completedPickups" name="Completed Pickups" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={20} />
                  <Line yAxisId="right" type="monotone" dataKey="successRate" name="Success Rate %" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center">
              <FaChartLine className="w-10 h-10 text-emerald-300 mb-2" />
              <p className="text-emerald-500 font-medium text-sm">No monthly data available</p>
              <p className="text-emerald-400 text-xs mt-1">Start making requests to see trends</p>
            </div>
          )}
        </div>

        {/* Pickup Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaChartPie className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Pickup Request Status</h3>
                <p className="text-emerald-500 text-xs">Distribution of request statuses</p>
              </div>
            </div>
          </div>
          
          {analytics?.pickupStatusDistribution && analytics.pickupStatusDistribution.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.pickupStatusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={70}
                    innerRadius={35}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {analytics.pickupStatusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center">
              <FaChartPie className="w-10 h-10 text-emerald-300 mb-2" />
              <p className="text-emerald-500 font-medium text-sm">No status data available</p>
              <p className="text-emerald-400 text-xs mt-1">Make pickup requests to see distribution</p>
            </div>
          )}
          
          {analytics?.pickupStatusDistribution && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {analytics.pickupStatusDistribution.map((status, index) => (
                <div key={index} className="flex items-center gap-1 p-1.5 bg-gray-50 rounded-md">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: status.color }}></div>
                  <p className="text-xs font-medium text-gray-600">{status.name}</p>
                  <p className="text-xs font-bold ml-auto" style={{ color: status.color }}>{status.value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Performance Indicators & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Performance Indicators */}
        <div className="lg:col-span-1 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaAward className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Performance Indicators</h3>
                <p className="text-emerald-500 text-xs">Key metrics for your NGO</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            {performanceIndicators.map((indicator, index) => (
              <div key={index} className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-1 bg-${indicator.color}-100 rounded-lg`}>
                      {React.cloneElement(indicator.icon, { className: `w-4 h-4 text-${indicator.color}-600` })}
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 text-sm">{indicator.title}</p>
                      <p className="text-lg font-bold text-gray-800">{indicator.value}</p>
                    </div>
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${indicator.progress}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className={`bg-gradient-to-r from-${indicator.color}-500 to-${indicator.color}-600 h-1.5 rounded-full`}
                  ></motion.div>
                </div>
                
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>{indicator.progress}%</span>
                  <span>100%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Donors */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-100 rounded-lg">
                <FaCrown className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Top Donors</h3>
                <p className="text-emerald-500 text-xs">Your most generous supporters</p>
              </div>
            </div>
          </div>
          
          {analytics?.topDonors && analytics.topDonors.length > 0 ? (
            <div className="space-y-3">
              {analytics.topDonors.slice(0, 5).map((donor, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-3 hover:bg-emerald-50 rounded-lg border border-gray-100 transition-all duration-300"
                >
                  <div className="flex-shrink-0">
                    {index < 3 ? (
                      <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-sm">
                        <FaTrophy className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-sm">
                        <span className="text-white font-bold text-sm">#{index + 1}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1 gap-1">
                      <div className="flex items-center gap-1">
                        <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                          <FaUser className="w-3 h-3 text-white" />
                        </div>
                        <h4 className="font-bold text-emerald-800 text-sm truncate">{donor.name}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Donations</p>
                          <p className="text-sm font-bold text-emerald-800">{donor.donations}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Weight</p>
                          <p className="text-sm font-bold text-emerald-800">{donor.quantity} kg</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Email</span>
                      <span className="font-medium text-gray-700 truncate ml-2">{donor.email}</span>
                    </div>
                    
                    <div className="mt-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-emerald-600">Donation Frequency</span>
                        <span className="font-medium text-emerald-700">
                          {Math.round((donor.donations / (quickStats?.activeDonors || 1)) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-emerald-100 rounded-full h-1 mt-1">
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-1 rounded-full" style={{ width: `${Math.min(100, (donor.donations / (quickStats?.activeDonors || 1)) * 100)}%` }}></div>
                      </div>
                    </div>
                  </div>
                  
                  {index < 3 && (
                    <div className="flex-shrink-0">
                      <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        index === 0 ? 'bg-amber-500 text-white' :
                        index === 1 ? 'bg-gray-400 text-white' :
                        'bg-amber-700 text-white'
                      }`}>
                        {index === 0 ? 'TOP' : index === 1 ? 'SILVER' : 'BRONZE'}
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-8 flex flex-col items-center justify-center">
              <FaUsers className="w-10 h-10 text-emerald-300 mb-2" />
              <p className="text-emerald-500 font-medium text-sm">No donor data available</p>
              <p className="text-emerald-400 text-xs mt-1">Start accepting donations to build relationships</p>
            </div>
          )}
        </div>
      </div>

      {/* Food Categories & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Food Categories */}
        <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaUtensils className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Food Categories</h3>
                <p className="text-emerald-500 text-xs">Distribution of received food types</p>
              </div>
            </div>
          </div>
          
          {analytics?.donationTypes && analytics.donationTypes.length > 0 ? (
            <div className="space-y-3">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.donationTypes}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={(entry) => `${entry.type}`}
                      outerRadius={60}
                      innerRadius={25}
                      paddingAngle={2}
                      dataKey="quantity"
                    >
                      {analytics.donationTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-2">
                {analytics.donationTypes.slice(0, 5).map((category, index) => (
                  <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-all duration-300">
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-gray-100 rounded-lg">
                        {getCategoryIcon(category.type)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{category.type}</p>
                        <p className="text-xs text-gray-500">{category.count} donations</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-800">{category.quantity} kg</p>
                      <p className="text-xs text-gray-500">{category.percentage}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 flex flex-col items-center justify-center">
              <FaUtensils className="w-10 h-10 text-emerald-300 mb-2" />
              <p className="text-emerald-500 font-medium text-sm">No food category data</p>
              <p className="text-emerald-400 text-xs mt-1">Start receiving donations to see categories</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaHistory className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Recent Activity</h3>
                <p className="text-emerald-500 text-xs">Latest pickup requests and updates</p>
              </div>
            </div>
          </div>
          
          {analytics?.recentActivity && analytics.recentActivity.length > 0 ? (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {analytics.recentActivity.slice(0, 6).map((activity, index) => (
                <div key={index} className="flex items-start gap-2 p-2 hover:bg-emerald-50 rounded-lg border border-gray-100 transition-all duration-300">
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <p className="font-medium text-gray-800 text-sm">{activity.action}</p>
                      <span className="text-xs text-gray-400">{activity.time}</span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2">
                      {activity.foodName && (
                        <div className="flex items-center gap-0.5">
                          <FaBoxOpen className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-600">{activity.foodName}</span>
                        </div>
                      )}
                      {activity.quantity && (
                        <div className="flex items-center gap-0.5">
                          <FaWeight className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-600">{activity.quantity} kg</span>
                        </div>
                      )}
                      {activity.donor && (
                        <div className="flex items-center gap-0.5">
                          <FaUser className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-600">{activity.donor}</span>
                        </div>
                      )}
                    </div>
                    
                    {activity.status && (
                      <div className="mt-1">
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                          {activity.status}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 flex flex-col items-center justify-center">
              <FaHistory className="w-10 h-10 text-emerald-300 mb-2" />
              <p className="text-emerald-500 font-medium text-sm">No recent activity</p>
              <p className="text-emerald-400 text-xs mt-1">Start interacting with the platform</p>
            </div>
          )}
        </div>
      </div>

      {/* Performance Trend Chart */}
      {analytics?.performanceTrend && analytics.performanceTrend.length > 0 && (
        <div className="bg-gradient-to-br from-white to-emerald-50 rounded-lg shadow-sm border border-emerald-100 p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <FaChartBar className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Performance Trend</h3>
                <p className="text-emerald-500 text-xs">Weekly performance over the last month</p>
              </div>
            </div>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={analytics.performanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" stroke="#6b7280" fontSize={10} />
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={10} label={{ value: 'Count', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={10} label={{ value: 'Rate (%)', angle: 90, position: 'insideRight', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar yAxisId="left" dataKey="pickupRequests" name="Pickup Requests" fill="#10B981" radius={[2, 2, 0, 0]} />
                <Bar yAxisId="left" dataKey="completedRequests" name="Completed Requests" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="approvalRate" name="Approval Rate" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="completionRate" name="Completion Rate" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Summary Footer - Updated with REAL DATA, no dummy data */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-8 h-8 bg-white/20 rounded-lg mb-2">
              <FaHandsHelping className="w-4 h-4 text-white" />
            </div>
            <p className="text-white/80 text-xs mb-0.5">Total Pickups</p>
            <p className="text-lg font-bold text-white">{quickStats?.totalPickupRequests || 0}</p>
            <p className="text-white/60 text-xs">Requests made</p>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-8 h-8 bg-white/20 rounded-lg mb-2">
              <FaCheckCircle className="w-4 h-4 text-white" />
            </div>
            <p className="text-white/80 text-xs mb-0.5">Approved Pickups</p>
            <p className="text-lg font-bold text-white">{quickStats?.approvedRequests || 0}</p>
            <p className="text-white/60 text-xs">Ready for collection</p>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-8 h-8 bg-white/20 rounded-lg mb-2">
              <FaTruck className="w-4 h-4 text-white" />
            </div>
            <p className="text-white/80 text-xs mb-0.5">Completed Pickups</p>
            <p className="text-lg font-bold text-white">{quickStats?.completedRequests || 0}</p>
            <p className="text-white/60 text-xs">Successfully delivered</p>
          </div>
        </div>
        
        <div className="text-center mt-3 pt-3 border-t border-white/20">
          <p className="text-white/80 text-xs">
            Total food rescued: {formatNumber(analytics?.overview?.totalFoodReceived || 0)} kg • 
            Helping feed communities in need
          </p>
        </div>
      </div>
    </div>
  );
};

export default NGOAnalyticsDashboard;