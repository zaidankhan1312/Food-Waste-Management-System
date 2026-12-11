// src/Pages/Notifications/DonorNotifications.jsx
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
  FaHistory,
  FaInfoCircle,
  FaUser
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../Components/Home/Navbar";

const DonorNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingAsRead, setMarkingAsRead] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")) || {};

  // Fetch notifications - FIXED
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

      // Backend returns { count, notifications } - FIXED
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

  // Mark notification as read - FIXED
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

      // Update local state - Backend uses 'read' not 'isRead' - FIXED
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
        return <FaTruck className="w-5 h-5 text-blue-500" />;
      case "approval":
        return <FaCheckCircle className="w-5 h-5 text-green-500" />;
      case "rejection":
        return <FaTimesCircle className="w-5 h-5 text-red-500" />;
      default:
        return <FaBell className="w-5 h-5 text-purple-500" />;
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

  // Get notification color - FIXED
  const getNotificationColor = (type, read) => {
    const baseClass = "rounded-xl p-4 mb-3 transition-all duration-300 hover:shadow-md ";
    
    if (read) { // Changed from isRead to read
      switch (type) {
        case "request":
          return baseClass + "bg-blue-50 border border-blue-100";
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
          return baseClass + "bg-blue-100 border-2 border-blue-300";
        case "approval":
          return baseClass + "bg-green-100 border-2 border-green-300";
        case "rejection":
          return baseClass + "bg-red-100 border-2 border-red-300";
        default:
          return baseClass + "bg-purple-100 border-2 border-purple-300";
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-blue-700 font-medium">Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-red-100 max-w-md text-center">
          <FaExclamationTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-500 font-medium mb-4">{error}</p>
          <button 
            onClick={fetchNotifications}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (<>
     
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-blue-800 mb-2">
                Donor Notifications
              </h1>
              <p className="text-blue-600">
                Stay updated with your donation activities
              </p>
              <p className="text-blue-500 mt-1 text-sm">
                Welcome, <span className="font-semibold">{user?.username || "Donor"}</span>
              </p>
            </div>
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-2xl shadow-lg text-white">
              <div className="text-center">
                <FaUser className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Donor</p>
              </div>
            </div>
          </div>
          <div className="h-1 w-24 bg-blue-400 rounded-full mt-4"></div>
        </motion.div>

        {/* Stats and Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-blue-100"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mb-2">
                  <FaEnvelope className="w-6 h-6 text-red-500" />
                </div>
                <p className="text-sm text-gray-600">Unread</p>
                <p className="text-2xl font-bold text-red-600">{unreadCount}</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-2">
                  <FaEnvelopeOpen className="w-6 h-6 text-green-500" />
                </div>
                <p className="text-sm text-gray-600">Read</p>
                <p className="text-2xl font-bold text-green-600">{notifications.length - unreadCount}</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-2">
                  <FaBell className="w-6 h-6 text-blue-500" />
                </div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-blue-600">{notifications.length}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {unreadCount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={markAllAsRead}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-5 py-2.5 rounded-xl font-medium hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-md"
                >
                  <FaCheck className="w-4 h-4" />
                  Mark All as Read
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchNotifications}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md"
              >
                <FaHistory className="w-4 h-4" />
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
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-blue-100"
        >
          {/* Header */}
          <div className="p-6 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-blue-800">
                  Your Donation Notifications
                </h2>
                <p className="text-blue-600 text-sm">
                  Updates about your donations and pickup requests from NGOs
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-xs text-blue-600">Request</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-blue-600">Approval</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-blue-600">Rejection</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Content */}
          <div className="p-6">
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-12 text-center"
              >
                <FaBell className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-blue-800 mb-2">
                  No notifications yet
                </h3>
                <p className="text-blue-600 mb-4">
                  You'll see notifications here when NGOs request to pick up your donations
                </p>
                <div className="text-sm text-gray-500">
                  <FaInfoCircle className="inline w-4 h-4 mr-1" />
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
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className="p-3 bg-white rounded-xl shadow-sm flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                notification.type === "request" ? "bg-blue-100 text-blue-800" :
                                notification.type === "approval" ? "bg-green-100 text-green-800" :
                                "bg-red-100 text-red-800"
                              }`}>
                                {getNotificationTypeLabel(notification.type)}
                              </span>
                              {!notification.read && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-gray-800 font-medium leading-relaxed">
                              {notification.message}
                            </p>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 ml-4">
                            {!notification.read && (
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => markAsRead(notification._id)}
                                disabled={markingAsRead === notification._id}
                                className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Mark as read"
                              >
                                {markingAsRead === notification._id ? (
                                  <FaSpinner className="w-4 h-4 animate-spin" />
                                ) : (
                                  <FaEnvelopeOpen className="w-4 h-4" />
                                )}
                              </motion.button>
                            )}
                          </div>
                        </div>
                        
                        {/* Timestamp */}
                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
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
            <div className="p-4 border-t border-blue-100 bg-blue-50">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <p className="text-blue-600 text-sm">
                  Showing {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                  {unreadCount > 0 && ` • ${unreadCount} unread`}
                </p>
                <div className="text-sm text-blue-500 mt-2 md:mt-0">
                  <FaInfoCircle className="inline w-3 h-3 mr-1" />
                  You'll get notified when NGOs request your donations
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
    </>
  );
};

export default DonorNotifications;