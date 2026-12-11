// src/components/Notifications/NotificationBase.jsx
import React, { useEffect, useState } from "react";
import {
  FaBell,
  FaCheckCircle,
  FaTimesCircle,
  FaTruck,
  FaSpinner,
  FaEnvelopeOpen,
  FaEnvelope,
  FaExclamationTriangle,
  FaCalendarAlt,
  FaClock,
  FaCheck,
  FaTrashAlt,
  FaHistory,
  FaUser,
  FaInfoCircle
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const NotificationBase = ({ userRole = "donor" }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingAsRead, setMarkingAsRead] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")) || {};

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      
      if (!token) {
        setError("Please log in to view notifications");
        setLoading(false);
        return;
      }

      const response = await fetch("http://localhost:3000/api/notifications", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.msg || `Failed to fetch notifications: ${response.status}`);
      }

      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Fetch notifications error:", err);
      setError(err.message || "Failed to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      setMarkingAsRead(notificationId);
      const response = await fetch(`http://localhost:3000/api/notifications/${notificationId}/read`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.msg || "Failed to mark as read");
      }

      setNotifications(prev =>
        prev.map(notif =>
          notif._id === notificationId ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error("Mark as read error:", error);
      alert(error.message || "Failed to mark notification as read");
    } finally {
      setMarkingAsRead(null);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.read);
      
      for (const notification of unreadNotifications) {
        await markAsRead(notification._id);
      }
      
      setTimeout(() => fetchNotifications(), 500);
    } catch (error) {
      console.error("Mark all as read error:", error);
      alert("Failed to mark all notifications as read");
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case "request":
        return <FaTruck className="w-4 h-4 text-emerald-500" />;
      case "approval":
        return <FaCheckCircle className="w-4 h-4 text-emerald-500" />;
      case "rejection":
        return <FaTimesCircle className="w-4 h-4 text-red-500" />;
      default:
        return <FaBell className="w-4 h-4 text-emerald-500" />;
    }
  };

  // Get notification type label
  const getNotificationTypeLabel = (type) => {
    switch (type) {
      case "request":
        return "Pickup Request";
      case "approval":
        return "Request Approved";
      case "rejection":
        return "Request Rejected";
      default:
        return "Notification";
    }
  };

  // Get notification color based on type
  const getNotificationColor = (type, read) => {
    const baseClass = "rounded-lg p-3 mb-2 transition-all duration-300 hover:shadow-md ";
    
    if (read) {
      switch (type) {
        case "request":
          return baseClass + "bg-emerald-50 border border-emerald-100";
        case "approval":
          return baseClass + "bg-green-50 border border-green-100";
        case "rejection":
          return baseClass + "bg-red-50 border border-red-100";
        default:
          return baseClass + "bg-gray-50 border border-gray-100";
      }
    } else {
      switch (type) {
        case "request":
          return baseClass + "bg-emerald-100 border-2 border-emerald-300";
        case "approval":
          return baseClass + "bg-green-100 border-2 border-green-300";
        case "rejection":
          return baseClass + "bg-red-100 border-2 border-red-300";
        default:
          return baseClass + "bg-emerald-100 border-2 border-emerald-300";
      }
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-10 h-10 text-emerald-500 animate-spin mx-auto mb-3" />
          <p className="text-emerald-700 font-medium text-sm">Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-lg shadow-md border border-red-100 max-w-md text-center">
          <FaExclamationTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-red-500 font-medium text-sm mb-4">{error}</p>
          <button 
            onClick={fetchNotifications}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-emerald-800 mb-1">
                Notifications
              </h1>
              <p className="text-emerald-600 text-sm">
                {userRole === "donor" 
                  ? "Stay updated with your donation activities" 
                  : "Track your pickup request status"}
              </p>
              <p className="text-emerald-500 text-xs mt-1">
                Welcome, <span className="font-semibold">{user?.username || user?.organizationName || "User"}</span>
              </p>
            </div>
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-lg shadow-md text-white">
              <div className="text-center">
                <FaBell className="w-5 h-5 mx-auto mb-1" />
                <p className="text-xs">Total</p>
                <p className="text-xl font-bold">{notifications.length}</p>
              </div>
            </div>
          </div>
          <div className="h-1 w-16 bg-emerald-400 rounded-full mt-3"></div>
        </motion.div>

        {/* Stats and Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4 mb-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-red-100 rounded-lg mb-1">
                  <FaEnvelope className="w-4 h-4 text-red-500" />
                </div>
                <p className="text-xs text-gray-500">Unread</p>
                <p className="text-xl font-bold text-red-600">{unreadCount}</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mb-1">
                  <FaEnvelopeOpen className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-xs text-gray-500">Read</p>
                <p className="text-xl font-bold text-green-600">{notifications.length - unreadCount}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {unreadCount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={markAllAsRead}
                  className="flex items-center gap-1.5 bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-all duration-200 shadow-sm"
                >
                  <FaCheck className="w-3 h-3" />
                  Mark All Read
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={fetchNotifications}
                className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-all duration-200"
              >
                <FaHistory className="w-3 h-3" />
                Refresh
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Notifications List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm border border-emerald-100 overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-emerald-800">
                  {userRole === "donor" ? "Your Donation Notifications" : "Your NGO Notifications"}
                </h2>
                <p className="text-emerald-600 text-xs">
                  {userRole === "donor" 
                    ? "Updates about your donations and pickup requests" 
                    : "Status updates for your pickup requests"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-xs text-emerald-600">Request</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-xs text-emerald-600">Approval</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span className="text-xs text-emerald-600">Rejection</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Content */}
          <div className="p-4">
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-10 text-center"
              >
                <FaBell className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-emerald-800 mb-1">No notifications yet</h3>
                <p className="text-emerald-600 text-sm mb-3">
                  {userRole === "donor" 
                    ? "You'll see notifications here when NGOs request to pick up your donations" 
                    : "You'll see notifications here when donors respond to your pickup requests"}
                </p>
                <div className="text-xs text-gray-400">
                  <FaInfoCircle className="inline w-3 h-3 mr-1" />
                  Notifications appear automatically when there's activity
                </div>
              </motion.div>
            ) : (
              <AnimatePresence>
                {notifications.map((notification, index) => (
                  <motion.div
                    key={notification._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className={getNotificationColor(notification.type, notification.read)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div className="p-2 bg-white rounded-lg shadow-sm flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                                notification.type === "request" ? "bg-emerald-100 text-emerald-700" :
                                notification.type === "approval" ? "bg-green-100 text-green-700" :
                                "bg-red-100 text-red-700"
                              }`}>
                                {getNotificationTypeLabel(notification.type)}
                              </span>
                              {!notification.read && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-gray-700 text-sm leading-relaxed">
                              {notification.message}
                            </p>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex items-center gap-1 ml-2">
                            {!notification.read && (
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => markAsRead(notification._id)}
                                disabled={markingAsRead === notification._id}
                                className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Mark as read"
                              >
                                {markingAsRead === notification._id ? (
                                  <FaSpinner className="w-3 h-3 animate-spin" />
                                ) : (
                                  <FaEnvelopeOpen className="w-3 h-3" />
                                )}
                              </motion.button>
                            )}
                          </div>
                        </div>
                        
                        {/* Timestamp */}
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="w-3 h-3" />
                            {new Date(notification.createdAt).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <FaClock className="w-3 h-3" />
                            {new Date(notification.createdAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-emerald-100 bg-emerald-50">
              <div className="flex flex-col md:flex-row items-center justify-between gap-2">
                <p className="text-emerald-600 text-xs">
                  Showing {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                  {unreadCount > 0 && ` • ${unreadCount} unread`}
                </p>
                <div className="text-xs text-emerald-500">
                  <FaInfoCircle className="inline w-3 h-3 mr-1" />
                  Notifications are automatically created when there's activity
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default NotificationBase;