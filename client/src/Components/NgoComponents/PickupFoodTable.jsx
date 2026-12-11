import React, { useEffect, useState } from "react";
import { 
  FaBell, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaTruck, 
  FaBoxOpen, 
  FaSpinner, 
  FaUser, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaTag,
  FaHistory,
  FaHourglassHalf,
  FaThumbsUp,
  FaThumbsDown,
  FaClipboardCheck,
  FaExclamationTriangle,
  FaBuilding,
  FaPhone,
  FaEnvelope,
  FaGlobe,
  FaInfoCircle,
  FaAddressCard,
  FaHeart,
  FaDonate,
  FaLeaf,
  FaShieldAlt,
  FaHandHoldingHeart,
  FaChevronDown,
  FaChevronUp,
  FaWeight,
  FaLocationArrow,
  FaArrowRight,
  FaUsers,
  FaExternalLinkAlt,
  FaRegClock,
  FaClipboardList,
  FaTimes,
  FaStar
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const DonorDashboard = () => {
  const [pickupRequests, setPickupRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [processingId, setProcessingId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequestDetails, setSelectedRequestDetails] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")) || {};

  /* ================= FETCH PICKUP REQUESTS ================= */
  useEffect(() => {
    const fetchPickupRequests = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/donations/requests", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("Fetched pickup requests:", data);
        const requests = data.requests || [];
        setPickupRequests(requests);
      } catch (err) {
        console.error("Fetch pickup requests error:", err);
        setError("Failed to load pickup requests. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPickupRequests();
    } else {
      setError("Please login to view requests");
      setLoading(false);
    }
  }, [token]);

  /* ================= RESPOND TO REQUEST ================= */
  const respondToRequest = async (requestId, action) => {
    if (!requestId || !action) return;

    setProcessingId(requestId);
    
    try {
      console.log(`Responding to request ${requestId} with action: ${action}`);
      
      const response = await fetch(`http://localhost:3000/api/donations/requests/${requestId}/respond`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });

      const responseText = await response.text();
      let responseData;
      
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (e) {
        console.error("Failed to parse response:", e);
        throw new Error("Server returned invalid response");
      }

      if (!response.ok) {
        throw new Error(responseData?.msg || `Server error: ${response.status}`);
      }

      console.log("Response successful:", responseData);

      setPickupRequests(prev => 
        prev.map(req => {
          if (req._id === requestId) {
            const updated = { 
              ...req, 
              status: action === "approve" ? "assigned" : "rejected"
            };
            if (action === "approve") {
              updated.assignedAt = new Date().toISOString();
              if (req.donationId) {
                updated.donationId = {
                  ...req.donationId,
                  status: "assigned"
                };
              }
            }
            return updated;
          }
          return req;
        })
      );

      alert(`✅ Request ${action === "approve" ? "approved and assigned to NGO" : "rejected"} successfully!`);

    } catch (err) {
      console.error("Error responding to request:", err);
      alert(`❌ Failed to ${action} request: ${err.message}`);
    } finally {
      setProcessingId(null);
      setShowConfirmModal(false);
      setSelectedAction(null);
      setSelectedRequestId(null);
    }
  };

  /* ================= CONFIRM ACTION ================= */
  const confirmAction = (requestId, action) => {
    setSelectedRequestId(requestId);
    setSelectedAction(action);
    setShowConfirmModal(true);
  };

  /* ================= VIEW DETAILS ================= */
  const viewRequestDetails = (request) => {
    setSelectedRequestDetails(request);
    setShowDetailsModal(true);
  };

  /* ================= FILTER REQUESTS ================= */
  const filteredRequests = pickupRequests.filter(request => {
    if (activeTab === "pending") return request.status === "pending";
    if (activeTab === "assigned") return request.status === "assigned";
    if (activeTab === "picked_up") return request.status === "picked_up";
    if (activeTab === "rejected") return request.status === "rejected";
    if (activeTab === "completed") return request.status === "completed";
    return true;
  });

  /* ================= STATUS BADGE ================= */
  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return {
          icon: <FaHourglassHalf className="w-4 h-4" />,
          text: "Pending",
          color: "bg-gradient-to-r from-amber-500/10 to-amber-500/5 text-amber-700 border border-amber-200",
          iconColor: "text-amber-500"
        };
      case "assigned":
        return {
          icon: <FaTruck className="w-4 h-4" />,
          text: "Assigned",
          color: "bg-gradient-to-r from-blue-500/10 to-blue-500/5 text-blue-700 border border-blue-200",
          iconColor: "text-blue-500"
        };
      case "picked_up":
        return {
          icon: <FaCheckCircle className="w-4 h-4" />,
          text: "Picked Up",
          color: "bg-gradient-to-r from-green-500/10 to-green-500/5 text-green-700 border border-green-200",
          iconColor: "text-green-500"
        };
      case "rejected":
        return {
          icon: <FaTimesCircle className="w-4 h-4" />,
          text: "Rejected",
          color: "bg-gradient-to-r from-rose-500/10 to-rose-500/5 text-rose-700 border border-rose-200",
          iconColor: "text-rose-500"
        };
      case "completed":
        return {
          icon: <FaClipboardCheck className="w-4 h-4" />,
          text: "Completed",
          color: "bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 text-emerald-700 border border-emerald-200",
          iconColor: "text-emerald-500"
        };
      default:
        return {
          icon: <FaTag className="w-4 h-4" />,
          text: status,
          color: "bg-gradient-to-r from-gray-500/10 to-gray-500/5 text-gray-700 border border-gray-200",
          iconColor: "text-gray-500"
        };
    }
  };

  /* ================= LOADING STATE ================= */
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <FaSpinner className="w-16 h-16 text-emerald-500 animate-spin mx-auto mb-4" />
            <div className="absolute inset-0 animate-ping">
              <FaLeaf className="w-16 h-16 text-teal-300 mx-auto mb-4" />
            </div>
          </div>
          <p className="text-emerald-700 font-medium text-lg">Loading your dashboard...</p>
          <p className="text-emerald-500 mt-2">Preparing your donation requests</p>
        </div>
      </div>
    );
  }

  /* ================= ERROR STATE ================= */
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-white to-emerald-50 p-8 rounded-3xl shadow-2xl border border-rose-100 max-w-md text-center">
          <div className="relative inline-block">
            <FaExclamationTriangle className="w-16 h-16 text-rose-400 mx-auto mb-4 animate-pulse" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-rose-100 rounded-full animate-ping"></div>
          </div>
          <p className="text-rose-500 font-medium text-lg mb-4">{error}</p>
          <motion.button 
            onClick={() => window.location.reload()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:shadow-xl transition-all duration-300 font-medium shadow-lg"
          >
            Retry
          </motion.button>
        </div>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 overflow-hidden">
      {/* Details Modal */}
      <AnimatePresence>
        {showDetailsModal && selectedRequestDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center p-4 z-[9999]"
            onClick={() => setShowDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-gradient-to-br from-white to-emerald-50 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden z-[10000] max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-24 translate-x-24"></div>
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                      <FaBoxOpen className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Request Details</h3>
                      <p className="text-emerald-100 mt-1">Complete information about this pickup request</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="p-2 hover:bg-white/20 rounded-xl transition-colors duration-300"
                  >
                    <FaTimes className="w-6 h-6 text-white" />
                  </button>
                </div>
              </div>

              {/* Modal Body - Scrollable */}
              <div className="flex-1 overflow-y-auto p-6">
                {/* Request Status & Timeline */}
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="text-xl font-bold text-emerald-800">Request Status</h4>
                      <div className="flex items-center gap-3 mt-2">
                        {getStatusBadge(selectedRequestDetails.status).icon}
                        <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusBadge(selectedRequestDetails.status).color}`}>
                          {getStatusBadge(selectedRequestDetails.status).text}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-600 text-sm">Request Date</p>
                      <p className="font-semibold text-emerald-800">
                        {new Date(selectedRequestDetails.requestedAt || selectedRequestDetails.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="relative pl-8">
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-400 to-teal-400"></div>
                    <div className="space-y-6">
                      <div className="relative">
                        <div className="absolute -left-10 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                          <FaRegClock className="w-3 h-3 text-white" />
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                          <p className="font-semibold text-emerald-800">Request Submitted</p>
                          <p className="text-emerald-600 text-sm">By {selectedRequestDetails.ngoName || selectedRequestDetails.ngoId?.organizationName || "NGO"}</p>
                        </div>
                      </div>
                      {selectedRequestDetails.status !== "pending" && (
                        <div className="relative">
                          <div className="absolute -left-10 w-6 h-6 bg-blue-500 rounded-full border-4 border-white flex items-center justify-center">
                            {selectedRequestDetails.status === "rejected" ? (
                              <FaTimesCircle className="w-3 h-3 text-white" />
                            ) : (
                              <FaCheckCircle className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                            <p className="font-semibold text-emerald-800">
                              {selectedRequestDetails.status === "rejected" ? "Request Rejected" : "Request Approved"}
                            </p>
                            <p className="text-emerald-600 text-sm">
                              {selectedRequestDetails.assignedAt 
                                ? new Date(selectedRequestDetails.assignedAt).toLocaleString()
                                : "Action taken"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column - NGO Information */}
                  <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
                      <div className="bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 p-4 border-b border-emerald-100">
                        <h4 className="font-bold text-emerald-800 flex items-center gap-3">
                          <FaBuilding className="text-emerald-500" />
                          NGO Information
                        </h4>
                      </div>
                      <div className="p-5 space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                            <FaUsers className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="font-bold text-emerald-800 text-lg">
                              {selectedRequestDetails.ngoName || selectedRequestDetails.ngoId?.organizationName || "NGO Organization"}
                            </p>
                            <p className="text-emerald-600 text-sm">Registered NGO</p>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {selectedRequestDetails.ngoId?.email && (
                            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                                <FaEnvelope className="w-4 h-4 text-emerald-600" />
                              </div>
                              <div>
                                <p className="text-sm text-emerald-600">Email Address</p>
                                <p className="font-medium text-emerald-800">{selectedRequestDetails.ngoId.email}</p>
                              </div>
                            </div>
                          )}
                          
                          {selectedRequestDetails.ngoId?.contactInfo && (
                            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                                <FaPhone className="w-4 h-4 text-emerald-600" />
                              </div>
                              <div>
                                <p className="text-sm text-emerald-600">Contact Number</p>
                                <p className="font-medium text-emerald-800">{selectedRequestDetails.ngoId.contactInfo}</p>
                              </div>
                            </div>
                          )}
                          
                          {selectedRequestDetails.ngoId?.address && (
                            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                                <FaMapMarkerAlt className="w-4 h-4 text-emerald-600" />
                              </div>
                              <div>
                                <p className="text-sm text-emerald-600">Organization Address</p>
                                <p className="font-medium text-emerald-800">{selectedRequestDetails.ngoId.address}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* NGO Message */}
                    {selectedRequestDetails.note && (
                      <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
                        <div className="bg-gradient-to-r from-amber-500/10 to-amber-500/5 p-4 border-b border-amber-100">
                          <h4 className="font-bold text-amber-800 flex items-center gap-3">
                            <FaClipboardList className="text-amber-500" />
                            Message from NGO
                          </h4>
                        </div>
                        <div className="p-5">
                          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                            <p className="text-amber-800 italic leading-relaxed">"{selectedRequestDetails.note}"</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Donation Information */}
                  <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
                      <div className="bg-gradient-to-r from-teal-500/10 to-teal-500/5 p-4 border-b border-teal-100">
                        <h4 className="font-bold text-teal-800 flex items-center gap-3">
                          <FaBoxOpen className="text-teal-500" />
                          Donation Details
                        </h4>
                      </div>
                      <div className="p-5">
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-xl border border-emerald-100">
                              <div className="flex items-center gap-2 mb-2">
                                <FaTag className="w-4 h-4 text-emerald-500" />
                                <p className="text-sm font-medium text-emerald-600">Food Item</p>
                              </div>
                              <p className="font-bold text-xl text-emerald-800">
                                {selectedRequestDetails.donationId?.foodName || "Not specified"}
                              </p>
                            </div>
                            
                            <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-xl border border-emerald-100">
                              <div className="flex items-center gap-2 mb-2">
                                <FaWeight className="w-4 h-4 text-emerald-500" />
                                <p className="text-sm font-medium text-emerald-600">Quantity</p>
                              </div>
                              <p className="font-bold text-xl text-emerald-800">
                                {selectedRequestDetails.donationId?.quantity || "0"} {selectedRequestDetails.donationId?.unit || "pieces"}
                              </p>
                            </div>
                          </div>
                          
                          <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-xl border border-emerald-100">
                            <div className="flex items-center gap-2 mb-2">
                              <FaLocationArrow className="w-4 h-4 text-emerald-500" />
                              <p className="text-sm font-medium text-emerald-600">Pickup Location</p>
                            </div>
                            <p className="font-bold text-lg text-emerald-800">
                              {selectedRequestDetails.donationId?.location || "Location not specified"}
                            </p>
                          </div>
                          
                          <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-xl border border-emerald-100">
                            <div className="flex items-center gap-2 mb-2">
                              <FaHistory className="w-4 h-4 text-emerald-500" />
                              <p className="text-sm font-medium text-emerald-600">Donation Status</p>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-lg text-emerald-800 capitalize">
                                {selectedRequestDetails.donationId?.status || "unknown"}
                              </span>
                              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                                selectedRequestDetails.donationId?.status === "available" ? "bg-green-100 text-green-700" :
                                selectedRequestDetails.donationId?.status === "assigned" ? "bg-blue-100 text-blue-700" :
                                selectedRequestDetails.donationId?.status === "completed" ? "bg-emerald-100 text-emerald-700" :
                                "bg-gray-100 text-gray-700"
                              }`}>
                                {selectedRequestDetails.donationId?.status || "Unknown"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons (for pending requests) */}
                    {selectedRequestDetails.status === "pending" && (
                      <div className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl border border-emerald-100 shadow-lg p-5">
                        <h4 className="font-bold text-emerald-800 mb-4 text-lg">Take Action</h4>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                              setShowDetailsModal(false);
                              confirmAction(selectedRequestDetails._id, "approve");
                            }}
                            disabled={processingId === selectedRequestDetails._id}
                            className="flex-1 flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-4 rounded-xl font-bold hover:shadow-xl transition-all duration-300 shadow-lg disabled:opacity-50"
                          >
                            {processingId === selectedRequestDetails._id && selectedAction === "approve" ? (
                              <FaSpinner className="w-5 h-5 animate-spin" />
                            ) : (
                              <FaThumbsUp className="w-5 h-5" />
                            )}
                            Approve Request
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                              setShowDetailsModal(false);
                              confirmAction(selectedRequestDetails._id, "reject");
                            }}
                            disabled={processingId === selectedRequestDetails._id}
                            className="flex-1 flex items-center justify-center gap-3 bg-gradient-to-r from-rose-500 to-red-600 text-white px-6 py-4 rounded-xl font-bold hover:shadow-xl transition-all duration-300 shadow-lg disabled:opacity-50"
                          >
                            {processingId === selectedRequestDetails._id && selectedAction === "reject" ? (
                              <FaSpinner className="w-5 h-5 animate-spin" />
                            ) : (
                              <FaThumbsDown className="w-5 h-5" />
                            )}
                            Reject Request
                          </motion.button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center p-4 z-[9999]"
            onClick={() => setShowConfirmModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-gradient-to-br from-white to-emerald-50 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden z-[10000]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`p-6 ${selectedAction === "approve" ? "bg-gradient-to-r from-emerald-500 to-teal-600" : "bg-gradient-to-r from-rose-500 to-red-600"} relative overflow-hidden`}>
                <div className="relative z-10 flex items-center gap-3">
                  <div className="p-3 bg-white/30 rounded-2xl backdrop-blur-sm">
                    {selectedAction === "approve" ? (
                      <FaTruck className="w-8 h-8 text-white" />
                    ) : (
                      <FaTimesCircle className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">
                      {selectedAction === "approve" ? "Approve Request" : "Reject Request"}
                    </h3>
                    <p className="text-white/90 mt-1">
                      {selectedAction === "approve" 
                        ? "Assign this pickup to the NGO?" 
                        : "Reject this pickup request?"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-5 rounded-2xl mb-6 border border-emerald-200">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className={`p-2 rounded-full ${selectedAction === "approve" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
                        {selectedAction === "approve" ? "✓" : "✗"}
                      </div>
                      <span className="text-emerald-700">
                        {selectedAction === "approve" 
                          ? "Assign the NGO to pick up your donation" 
                          : "Reject the pickup request"}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-2 rounded-full bg-emerald-100 text-emerald-600">📨</div>
                      <span className="text-emerald-700">Send notification to the NGO</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-2 rounded-full bg-emerald-100 text-emerald-600">🔄</div>
                      <span className="text-emerald-700">
                        {selectedAction === "approve" 
                          ? "Update donation status to 'assigned'" 
                          : "Make donation available for other NGOs"}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowConfirmModal(false);
                      setSelectedAction(null);
                      setSelectedRequestId(null);
                    }}
                    disabled={processingId === selectedRequestId}
                    className="flex-1 px-4 py-3 border-2 border-emerald-200 text-emerald-700 rounded-xl font-bold hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => respondToRequest(selectedRequestId, selectedAction)}
                    disabled={processingId === selectedRequestId}
                    className={`flex-1 px-4 py-3 text-white rounded-xl font-bold transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center justify-center gap-3 ${
                      selectedAction === "approve" 
                        ? "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700" 
                        : "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700"
                    } disabled:opacity-50`}
                  >
                    {processingId === selectedRequestId ? (
                      <>
                        <FaSpinner className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {selectedAction === "approve" ? (
                          <FaThumbsUp className="w-5 h-5" />
                        ) : (
                          <FaThumbsDown className="w-5 h-5" />
                        )}
                        Confirm {selectedAction === "approve" ? "Approve" : "Reject"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl shadow-lg">
                    <FaTruck className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      Pickup Requests
                    </h1>
                    <p className="text-emerald-600">Manage NGO requests for your donations</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-lg border border-emerald-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <FaUser className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-emerald-600">Logged in as</p>
                    <p className="font-semibold text-emerald-800">{user?.username || "Donor"}</p>
                  </div>
                </div>
                <div className="relative">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4 rounded-2xl shadow-lg">
                    <FaBell className="w-6 h-6 text-white" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 rounded-full text-xs text-white flex items-center justify-center font-bold shadow-lg">
                      {pickupRequests.filter(r => r.status === "pending").length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-emerald-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-600 text-sm font-medium">Pending</p>
                  <p className="text-2xl font-bold text-emerald-800 mt-1">
                    {pickupRequests.filter(r => r.status === "pending").length}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl shadow-md">
                  <FaHourglassHalf className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-blue-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Assigned</p>
                  <p className="text-2xl font-bold text-blue-800 mt-1">
                    {pickupRequests.filter(r => r.status === "assigned").length}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl shadow-md">
                  <FaTruck className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-green-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Picked Up</p>
                  <p className="text-2xl font-bold text-green-800 mt-1">
                    {pickupRequests.filter(r => r.status === "picked_up").length}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-green-100 to-green-200 rounded-xl shadow-md">
                  <FaCheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-rose-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-rose-600 text-sm font-medium">Rejected</p>
                  <p className="text-2xl font-bold text-rose-800 mt-1">
                    {pickupRequests.filter(r => r.status === "rejected").length}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-rose-100 to-rose-200 rounded-xl shadow-md">
                  <FaTimesCircle className="w-5 h-5 text-rose-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-teal-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-600 text-sm font-medium">Total</p>
                  <p className="text-2xl font-bold text-teal-800 mt-1">
                    {pickupRequests.length}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-teal-100 to-teal-200 rounded-xl shadow-md">
                  <FaHandHoldingHeart className="w-5 h-5 text-teal-600" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Content */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100">
            {/* Tabs */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">All Requests</h2>
                  <p className="text-emerald-100">Review and manage pickup requests</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["pending", "assigned", "picked_up", "rejected", "completed"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 ${
                        activeTab === tab
                          ? "bg-white text-emerald-700 shadow-lg"
                          : "bg-white/20 text-white hover:bg-white/30"
                      }`}
                    >
                      {tab === "pending" && <FaHourglassHalf className="w-4 h-4" />}
                      {tab === "assigned" && <FaTruck className="w-4 h-4" />}
                      {tab === "picked_up" && <FaCheckCircle className="w-4 h-4" />}
                      {tab === "rejected" && <FaTimesCircle className="w-4 h-4" />}
                      {tab === "completed" && <FaClipboardCheck className="w-4 h-4" />}
                      <span>{tab.charAt(0).toUpperCase() + tab.slice(1).replace('_', ' ')}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        activeTab === tab ? 'bg-emerald-100 text-emerald-700' : 'bg-white/30 text-white'
                      }`}>
                        {pickupRequests.filter(r => r.status === tab).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Requests Grid */}
            <div className="p-6">
              {filteredRequests.length === 0 ? (
                <div className="text-center py-12">
                  <FaBoxOpen className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-emerald-800 mb-2">
                    No {activeTab.replace('_', ' ')} requests
                  </h3>
                  <p className="text-emerald-600">
                    {activeTab === "pending" 
                      ? "You don't have any pending requests at the moment." 
                      : `You don't have any ${activeTab.replace('_', ' ')} requests.`}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <AnimatePresence>
                    {filteredRequests.map((request, index) => {
                      const statusBadge = getStatusBadge(request.status);
                      
                      return (
                        <motion.div
                          key={request._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -4 }}
                          className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl shadow-lg border border-emerald-100 overflow-hidden hover:shadow-xl transition-all duration-300"
                        >
                          <div className="p-5">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <FaBuilding className="w-6 h-6 text-white" />
                                  </div>
                                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full border-2 border-white flex items-center justify-center">
                                    <FaUser className="w-2.5 h-2.5 text-emerald-600" />
                                  </div>
                                </div>
                                <div>
                                  <h3 className="font-bold text-emerald-800">
                                    {request.ngoName || request.ngoId?.organizationName || "NGO Organization"}
                                  </h3>
                                  <p className="text-emerald-500 text-sm flex items-center gap-1">
                                    <FaCalendarAlt className="w-3 h-3" />
                                    {new Date(request.requestedAt || request.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${statusBadge.color}`}>
                                  <span className={statusBadge.iconColor}>{statusBadge.icon}</span>
                                  <span className="font-bold">{statusBadge.text}</span>
                                </span>
                                {request.status === "pending" && (
                                  <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-1 rounded-full">
                                    Awaiting response
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div className="bg-white p-3 rounded-xl border border-emerald-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <FaTag className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-600 text-sm font-medium">Food Item</span>
                                </div>
                                <p className="font-bold text-emerald-800 truncate">
                                  {request.donationId?.foodName || "Unknown"}
                                </p>
                              </div>
                              <div className="bg-white p-3 rounded-xl border border-emerald-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <FaWeight className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-600 text-sm font-medium">Quantity</span>
                                </div>
                                <p className="font-bold text-emerald-800">
                                  {request.donationId?.quantity} {request.donationId?.unit || "pieces"}
                                </p>
                              </div>
                              <div className="bg-white p-3 rounded-xl border border-emerald-100 col-span-2">
                                <div className="flex items-center gap-2 mb-1">
                                  <FaLocationArrow className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-600 text-sm font-medium">Location</span>
                                </div>
                                <p className="font-bold text-emerald-800 truncate">
                                  {request.donationId?.location || "Unknown"}
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between border-t border-emerald-100 pt-4">
                              <button
                                onClick={() => viewRequestDetails(request)}
                                className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium transition-all duration-300 group"
                              >
                                <div className="p-2 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors duration-300">
                                  <FaExternalLinkAlt className="w-4 h-4" />
                                </div>
                                <span>View Details</span>
                              </button>
                              
                              {request.status === "pending" && (
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => confirmAction(request._id, "approve")}
                                    disabled={processingId === request._id}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 shadow-md disabled:opacity-50"
                                  >
                                    {processingId === request._id && selectedAction === "approve" ? (
                                      <FaSpinner className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <FaThumbsUp className="w-4 h-4" />
                                    )}
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    onClick={() => confirmAction(request._id, "reject")}
                                    disabled={processingId === request._id}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 shadow-md disabled:opacity-50"
                                  >
                                    {processingId === request._id && selectedAction === "reject" ? (
                                      <FaSpinner className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <FaThumbsDown className="w-4 h-4" />
                                    )}
                                    <span>Reject</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;