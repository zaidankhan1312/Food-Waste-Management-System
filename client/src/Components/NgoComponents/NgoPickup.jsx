import React, { useEffect, useState } from "react";
import { FaTruck, FaCheckCircle, FaTimesCircle, FaSpinner, FaBox, FaMapMarkerAlt, FaTag, FaCalendarAlt, FaWeightHanging } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const NgoPickup = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionType, setActionType] = useState(""); // "accept" or "reject"
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const fetchPickupRequests = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:3000/api/donations/requests",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || "Failed to load pickup requests");
      }

      setRequests(data.requests);
    } catch (err) {
      console.error(err);
      setError("Unable to fetch pickup requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickupRequests();
  }, []);

  const handleAction = async (id, status) => {
    try {
      const token = localStorage.getItem("token");

      await fetch(
        `http://localhost:3000/api/donations/requests/${id}/respond`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      fetchPickupRequests();
    } catch (err) {
      console.error(`${status} failed`, err);
      alert(`Failed to ${status} request`);
    }
  };

  const openConfirmModal = (request, action) => {
    setSelectedRequest(request);
    setActionType(action);
    setShowConfirmModal(true);
  };

  const confirmAction = () => {
    if (selectedRequest && actionType) {
      const status = actionType === "accept" ? "accepted" : "rejected";
      handleAction(selectedRequest._id, status);
      setShowConfirmModal(false);
      setSelectedRequest(null);
      setActionType("");
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "requested":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: FaTruck,
          label: "Requested"
        };
      case "accepted":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: FaCheckCircle,
          label: "Accepted"
        };
      case "rejected":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: FaTimesCircle,
          label: "Rejected"
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: FaCalendarAlt,
          label: status
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-12 h-12 text-emerald-500 animate-spin mx-auto mb-4" />
          <p className="text-emerald-700 font-medium text-sm md:text-base">Loading pickup requests...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center p-4">
        <div className="bg-white p-6 md:p-8 rounded-xl md:rounded-2xl shadow-lg border border-red-100 max-w-md">
          <p className="text-red-500 text-center font-medium text-sm md:text-base">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white p-3 md:p-4 lg:p-6 xl:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 md:mb-8 lg:mb-10"
        >
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-emerald-800 mb-2">
            Pickup Requests
          </h1>
          <p className="text-emerald-600 text-base md:text-lg">
            Manage food pickup requests
          </p>
          <div className="h-1 w-20 md:w-24 bg-emerald-400 rounded-full mt-3 md:mt-4"></div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-xl md:rounded-2xl shadow-lg md:shadow-xl overflow-hidden border border-emerald-100"
        >
          <div className="p-4 md:p-6 lg:p-8 border-b border-emerald-100 bg-gradient-to-r from-emerald-500 to-emerald-600">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-white">Manage Pickup Requests</h2>
                <p className="text-emerald-100 mt-1 text-sm md:text-base">
                  {requests.length} request{requests.length !== 1 ? 's' : ''} pending
                </p>
              </div>
              <div className="bg-white/20 p-2 md:p-3 rounded-lg md:rounded-xl">
                <FaTruck className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-white" />
              </div>
            </div>
          </div>

          <div className={`transition-all duration-300 ${requests.length === 0 ? 'max-h-40' : 'max-h-[600px] md:max-h-[700px] lg:max-h-[800px] overflow-auto'}`}>
            <div className="overflow-x-auto">
              {requests.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 md:p-10 lg:p-12 text-center"
                >
                  <FaBox className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 text-emerald-300 mx-auto mb-3 md:mb-4" />
                  <h3 className="text-lg md:text-xl font-semibold text-emerald-800 mb-2">
                    No Pickup Requests
                  </h3>
                  <p className="text-emerald-600 text-sm md:text-base">
                    No pickup requests available yet
                  </p>
                </motion.div>
              ) : (
                <motion.table
                  layout
                  className="w-full min-w-[700px] md:min-w-full"
                >
                  <thead>
                    <tr className="bg-emerald-50">
                      <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                        <div className="flex items-center gap-1 md:gap-2">
                          <FaBox className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                          <span className="text-xs md:text-sm">Food</span>
                        </div>
                      </th>
                      <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                        <div className="flex items-center gap-1 md:gap-2">
                          <FaTag className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                          <span className="text-xs md:text-sm">Category</span>
                        </div>
                      </th>
                      <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                        <div className="flex items-center gap-1 md:gap-2">
                          <FaWeightHanging className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                          <span className="text-xs md:text-sm">Quantity</span>
                        </div>
                      </th>
                      <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                        <div className="flex items-center gap-1 md:gap-2">
                          <FaMapMarkerAlt className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                          <span className="text-xs md:text-sm">Location</span>
                        </div>
                      </th>
                      <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                        <div className="flex items-center gap-1 md:gap-2">
                          <FaCalendarAlt className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                          <span className="text-xs md:text-sm">Status</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <AnimatePresence>
                    <tbody>
                      {requests.map((req, index) => {
                        const statusConfig = getStatusConfig(req.status);
                        const StatusIcon = statusConfig.icon;
                        
                        return (
                          <motion.tr
                            key={req._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="border-t border-emerald-50 hover:bg-emerald-50/50 transition-colors duration-200"
                          >
                            <td className="p-3 md:p-4">
                              <div className="font-medium text-emerald-800 text-sm md:text-base">
                                {req.donationId?.foodName || "Unknown Food"}
                              </div>
                            </td>
                            <td className="p-3 md:p-4">
                              <div className="text-emerald-700 text-sm md:text-base">
                                {req.donationId?.category || "Uncategorized"}
                              </div>
                            </td>
                            <td className="p-3 md:p-4">
                              <div className="inline-flex items-center gap-1 md:gap-2 px-2 py-1 md:px-3 md:py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium text-xs md:text-sm">
                                <FaWeightHanging className="w-2 h-2 md:w-3 md:h-3" />
                                <span>{req.donationId?.quantity || 0} {req.donationId?.unit || "units"}</span>
                              </div>
                            </td>
                            <td className="p-3 md:p-4 text-emerald-700 text-sm md:text-base">
                              {req.donationId?.location || "Unknown Location"}
                            </td>
                            <td className="p-3 md:p-4">
                              <div className={`inline-flex items-center gap-1 md:gap-2 px-2 py-1 md:px-3 md:py-1.5 rounded-full text-xs md:text-sm font-medium border ${statusConfig.color}`}>
                                <StatusIcon className="w-2.5 h-2.5 md:w-3 md:h-3 lg:w-3.5 lg:h-3.5" />
                                <span>{statusConfig.label}</span>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </AnimatePresence>
                </motion.table>
              )}
            </div>
          </div>

          {requests.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-3 md:p-4 border-t border-emerald-100 bg-emerald-50"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 text-xs md:text-sm text-emerald-600">
                <div>
                  Showing {requests.length} request{requests.length !== 1 ? 's' : ''}
                </div>
                <div className="flex flex-wrap items-center gap-2 md:gap-3 lg:gap-4">
                  <div className="flex items-center gap-1 md:gap-2">
                    <div className="w-2 h-2 md:w-3 md:h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-xs md:text-sm">Pending</span>
                  </div>
                  <div className="flex items-center gap-1 md:gap-2">
                    <div className="w-2 h-2 md:w-3 md:h-3 bg-green-500 rounded-full"></div>
                    <span className="text-xs md:text-sm">Accepted</span>
                  </div>
                  <div className="flex items-center gap-1 md:gap-2">
                    <div className="w-2 h-2 md:w-3 md:h-3 bg-red-500 rounded-full"></div>
                    <span className="text-xs md:text-sm">Rejected</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && selectedRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 md:p-4 z-50"
            onClick={() => setShowConfirmModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-xl md:rounded-2xl shadow-xl md:shadow-2xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className={`p-4 md:p-5 lg:p-6 ${actionType === "accept" ? "bg-gradient-to-r from-green-500 to-green-600" : "bg-gradient-to-r from-red-500 to-red-600"}`}>
                <div className="flex items-center gap-2 md:gap-3">
                  {actionType === "accept" ? (
                    <FaCheckCircle className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-white" />
                  ) : (
                    <FaTimesCircle className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-white" />
                  )}
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-white">
                      Confirm {actionType === "accept" ? "Acceptance" : "Rejection"}
                    </h3>
                    <p className="text-white/90 mt-1 text-sm md:text-base">
                      Are you sure you want to {actionType} this request?
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-4 md:p-5 lg:p-6">
                <div className="mb-4 md:mb-5 lg:mb-6 bg-emerald-50 p-3 md:p-4 rounded-lg md:rounded-xl">
                  <h4 className="font-semibold text-emerald-800 mb-2 md:mb-3 text-sm md:text-base">Request Details</h4>
                  <div className="space-y-2 md:space-y-3 text-xs md:text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Food:</span>
                      <span className="font-medium text-emerald-800">{selectedRequest.donationId?.foodName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Category:</span>
                      <span className="font-medium text-emerald-800">{selectedRequest.donationId?.category || "N/A"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Quantity:</span>
                      <span className="font-medium text-emerald-800">{selectedRequest.donationId?.quantity} {selectedRequest.donationId?.unit}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Location:</span>
                      <span className="font-medium text-emerald-800">{selectedRequest.donationId?.location}</span>
                    </div>
                    {selectedRequest.note && (
                      <div className="pt-2 md:pt-3 border-t border-emerald-200">
                        <div className="text-emerald-600 mb-1">Note:</div>
                        <div className="text-emerald-700 italic bg-white p-2 rounded border border-emerald-100 text-xs md:text-sm">
                          "{selectedRequest.note}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowConfirmModal(false)}
                    className="flex-1 px-3 py-2 md:px-4 md:py-3 border-2 border-emerald-200 text-emerald-700 rounded-lg md:rounded-xl font-medium hover:bg-emerald-50 transition-colors duration-200 text-sm md:text-base"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={confirmAction}
                    className={`flex-1 px-3 py-2 md:px-4 md:py-3 text-white rounded-lg md:rounded-xl font-medium transition-all duration-200 shadow-md text-sm md:text-base ${
                      actionType === "accept"
                        ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                        : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                    }`}
                  >
                    {actionType === "accept" ? "Accept Request" : "Reject Request"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NgoPickup;