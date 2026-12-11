import React from "react";
import {
  FaUsers,
  FaHandHoldingHeart,
  FaDonate,
  FaTruck,
  FaCalendarCheck,
  FaChartLine,
  FaClock,
  FaExclamationTriangle,
} from "react-icons/fa";
import { motion } from "framer-motion";

const AdminStatsCards = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl shadow-lg p-6 animate-pulse border border-emerald-100"
          >
            <div className="h-8 w-24 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8 bg-white rounded-xl shadow-lg border border-emerald-100">
        <p className="text-gray-500">No statistics data available</p>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers || 0,
      icon: <FaUsers className="w-6 h-6" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: `+${stats?.userGrowth || "0"}%`,
      description: "Registered users",
    },
    {
      title: "Donations",
      value: stats?.totalDonations || 0,
      icon: <FaDonate className="w-6 h-6" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: `${stats?.successRate || "0"}% success`,
      description: "Food donations",
    },
    {
      title: "NGOs",
      value: stats?.totalNGOs || 0,
      icon: <FaHandHoldingHeart className="w-6 h-6" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: `${stats?.pendingNGOs || 0} pending`,
      description: "Registered NGOs",
    },
    {
      title: "Food Saved",
      value: stats?.totalFoodSaved || "0 units",
      icon: <FaTruck className="w-6 h-6" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: "Impact",
      description: "Total quantity",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
          className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${card.bgColor} rounded-lg`}>
                <div className={card.color}>{card.icon}</div>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${card.bgColor} ${card.color}`}>
                {card.change}
              </span>
            </div>
            
            <h3 className="text-3xl font-bold text-gray-800 mb-1">
              {card.value}
            </h3>
            <p className="text-gray-600 font-medium mb-1">{card.title}</p>
            <p className="text-sm text-gray-500">{card.description}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default AdminStatsCards;