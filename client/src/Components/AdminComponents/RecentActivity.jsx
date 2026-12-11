import React from "react";
import { 
  FaUserPlus, 
  FaDonate, 
  FaHandshake, 
  FaClock, 
  FaCalendarAlt,
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight,
  FaFilter
} from "react-icons/fa";
import { motion } from "framer-motion";

const RecentActivity = ({ 
  data, 
  loading,
  activities: propActivities,
  currentPage = 1,
  totalPages = 1,
  onNextPage,
  onPrevPage,
  itemsPerPage = 10,
  totalItems = 0
}) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="h-6 w-48 bg-gray-200 rounded mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  // Use propActivities if provided (from parent), otherwise generate from data
  let activities = propActivities || [];

  if (!propActivities && data) {
    // Generate activities from data (backward compatibility)
    if (data?.users && data.users.length > 0) {
      data.users.forEach(user => {
        activities.push({
          type: "user",
          icon: <FaUserPlus className="w-5 h-5 text-blue-500" />,
          title: `New ${user.role} registered`,
          description: `${user.username} (${user.email})`,
          time: new Date(user.createdAt).toLocaleDateString(),
          status: user.status,
          color: "bg-blue-50 border-blue-100",
          createdAt: new Date(user.createdAt).getTime()
        });
      });
    }

    // Add recent donations
    if (data?.donations && data.donations.length > 0) {
      data.donations.forEach(donation => {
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

    // Add recent pickups
    if (data?.pickupRequests && data.pickupRequests.length > 0) {
      data.pickupRequests.forEach(pickup => {
        activities.push({
          type: "pickup",
          icon: <FaHandshake className="w-5 h-5 text-purple-500" />,
          title: "Pickup request created",
          description: `${pickup.ngoId?.organizationName || 'NGO'} requested pickup`,
          time: new Date(pickup.createdAt).toLocaleDateString(),
          status: pickup.status,
          color: "bg-purple-50 border-purple-100",
          createdAt: new Date(pickup.createdAt).getTime()
        });
      });
    }

    // Sort by time (most recent first)
    activities.sort((a, b) => b.createdAt - a.createdAt);
  }

  if (!data && (!propActivities || propActivities.length === 0)) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="text-center py-8">
          <FaExclamationCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No recent activity data available</p>
        </div>
      </div>
    );
  }

  // Use totalItems from props or calculate from activities
  const displayTotalItems = totalItems > 0 ? totalItems : activities.length;
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, displayTotalItems);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <FaClock className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Recent Activity
              </h2>
              <p className="text-gray-600 text-sm">
                Latest actions on the platform
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Filter/Page Info Badge */}
            {totalPages > 1 && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-200">
                <FaFilter className="w-3 h-3 text-blue-500" />
                <span className="text-xs font-medium text-blue-700">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            )}
            {displayTotalItems > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FaCalendarAlt className="w-4 h-4" />
                <span>Showing {startItem}-{endItem} of {displayTotalItems} activities</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity List */}
      <div className="p-6">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <FaExclamationCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-start gap-4 p-4 rounded-lg ${activity.color} border`}
              >
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {activity.title}
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {activity.description}
                      </p>
                    </div>
                    <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full border">
                      {activity.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      activity.status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : activity.status === 'approved' || activity.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {activity.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-100">
            <div className="text-sm text-gray-500">
              <span className="font-medium">{itemsPerPage}</span> activities per page
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onPrevPage}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <FaChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <div className="flex items-center gap-1">
                {[...Array(Math.min(totalPages, 5))].map((_, idx) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = idx + 1;
                  } else if (currentPage <= 3) {
                    pageNum = idx + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + idx;
                  } else {
                    pageNum = currentPage - 2 + idx;
                  }
                  
                  if (pageNum > 0 && pageNum <= totalPages) {
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          const newPage = pageNum;
                          if (newPage > currentPage) {
                            for (let i = 0; i < (newPage - currentPage); i++) onNextPage();
                          } else if (newPage < currentPage) {
                            for (let i = 0; i < (currentPage - newPage); i++) onPrevPage();
                          }
                        }}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${
                          currentPage === pageNum
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  return null;
                })}
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <span className="text-gray-400 mx-1">...</span>
                )}
              </div>
              <button
                onClick={onNextPage}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next
                <FaChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentActivity;