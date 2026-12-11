import React, { useEffect, useState } from "react";
import { FaTruck, FaBoxOpen, FaSpinner, FaMapMarkerAlt, FaUser, FaTag, FaCalendarAlt, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const PickupRequests = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")) || {};

  /* ================= FETCH DONATIONS ================= */
  useEffect(() => {
    const fetchDonations = async () => {
      try {
        // Using fetch API instead of axios
        const response = await fetch("http://localhost:3000/api/donations", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setDonations(data.donations || []);
      } catch (err) {
        console.error("Fetch donations error:", err);
        setError("Failed to load donations. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDonations();
    } else {
      setError("Please login to view donations");
      setLoading(false);
    }
  }, [token]);

  /* ================= OPEN MODAL ================= */
  const openModal = (donation) => {
    setSelectedDonation(donation);
    setNote("");
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (!submitting) {
      setShowModal(false);
      setSelectedDonation(null);
      setNote("");
      setFormError("");
    }
  };

  /* ================= SEND PICKUP REQUEST ================= */
  const sendPickupRequest = async () => {
    // Validation
    if (!note.trim()) {
      setFormError("Please add a note with pickup instructions");
      return;
    }

    if (!selectedDonation?._id) {
      setFormError("Invalid donation selected");
      return;
    }

    if (!token) {
      setFormError("Your session has expired. Please login again.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      console.log("📤 Sending pickup request...");
      console.log("Data:", {
        donationId: selectedDonation._id,
        note: note.trim(),
        ngoName: user?.organizationName || user?.username
      });

      // Using fetch API for better control
      const response = await fetch("http://localhost:3000/api/donations/request", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          donationId: selectedDonation._id,
          note: note.trim()
        })
      });

      console.log("Response status:", response.status);

      // Get response as text first
      const responseText = await response.text();
      console.log("Raw response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (e) {
        console.error("Failed to parse JSON:", e);
        throw new Error("Server returned invalid response");
      }

      if (!response.ok) {
        throw new Error(
          responseData?.msg || 
          responseData?.message || 
          responseData?.error || 
          `Server error: ${response.status}`
        );
      }

      console.log("✅ Success:", responseData);

      // Update local state
      setDonations(prev => 
        prev.map(d => 
          d._id === selectedDonation._id 
            ? { ...d, status: "requested" } 
            : d
        )
      );

      // Show success message
      setShowModal(false);
      setSelectedDonation(null);
      setNote("");
      
      // Success notification
      alert("✅ Pickup request sent successfully!\n\nThe donor has been notified.");
      
    } catch (err) {
      console.error("❌ Request failed:", err);
      
      let errorMessage = "Failed to send request. Please try again.";
      
      if (err.message.includes("Server error: 400")) {
        errorMessage = "This donation is no longer available.";
      } else if (err.message.includes("Server error: 401")) {
        errorMessage = "Session expired. Please login again.";
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => window.location.href = "/login", 2000);
      } else if (err.message.includes("Server error: 403")) {
        errorMessage = "You don't have permission to request pickups.";
      } else if (err.message.includes("Server error: 404")) {
        errorMessage = "Donation not found.";
      } else if (err.message.includes("Server error: 500")) {
        errorMessage = "Server error. Please contact support or try again later.";
      } else if (err.message.includes("Network")) {
        errorMessage = "Network error. Please check your connection.";
      } else {
        errorMessage = err.message;
      }
      
      setFormError(errorMessage);
      
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= HELPER FUNCTIONS ================= */
  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 border-green-200";
      case "requested":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "picked":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  /* ================= LOADING STATE ================= */
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-12 h-12 text-emerald-500 animate-spin mx-auto mb-4" />
          <p className="text-emerald-700 font-medium">Loading available donations...</p>
        </div>
      </div>
    );
  }

  /* ================= ERROR STATE ================= */
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-red-100 max-w-md text-center">
          <FaExclamationTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-500 font-medium mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 md:mb-8 lg:mb-10"
        >
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-emerald-800 mb-2">
            Available Donations
          </h1>
          <p className="text-emerald-600 text-base md:text-lg">
            Pick up food and help your community
          </p>
          <div className="h-1 w-20 md:w-24 bg-emerald-400 rounded-full mt-3 md:mt-4"></div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-xl md:rounded-2xl shadow-lg md:shadow-xl border border-emerald-100"
        >
          {/* Header */}
          <div className="p-4 md:p-6 lg:p-8 border-b border-emerald-100 bg-gradient-to-r from-emerald-500 to-emerald-600">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-white">Donations List</h2>
                <p className="text-emerald-100 mt-1 text-sm md:text-base">Request pickup for available food donations</p>
              </div>
              <div className="bg-white/20 p-2 md:p-3 rounded-lg md:rounded-xl">
                <FaTruck className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            {donations.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 md:p-10 lg:p-12 text-center"
              >
                <FaBoxOpen className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 text-emerald-300 mx-auto mb-3 md:mb-4" />
                <h3 className="text-lg md:text-xl font-semibold text-emerald-800 mb-2">
                  No Donations Available
                </h3>
                <p className="text-emerald-600 text-sm md:text-base">
                  Check back later for food donations
                </p>
              </motion.div>
            ) : (
              <motion.table
                layout
                className="w-full min-w-[800px] md:min-w-full"
              >
                <thead>
                  <tr className="bg-emerald-50">
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                      <div className="flex items-center gap-1 md:gap-2">
                        <FaTag className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                        <span className="text-xs md:text-sm">Food</span>
                      </div>
                    </th>
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700 text-xs md:text-sm">Quantity</th>
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                      <div className="flex items-center gap-1 md:gap-2">
                        <FaMapMarkerAlt className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                        <span className="text-xs md:text-sm">Location</span>
                      </div>
                    </th>
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                      <div className="flex items-center gap-1 md:gap-2">
                        <FaUser className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                        <span className="text-xs md:text-sm">Donor</span>
                      </div>
                    </th>
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700">
                      <div className="flex items-center gap-1 md:gap-2">
                        <FaCalendarAlt className="text-emerald-500 w-3 h-3 md:w-4 md:h-4" />
                        <span className="text-xs md:text-sm">Status</span>
                      </div>
                    </th>
                    <th className="p-3 md:p-4 text-left font-semibold text-emerald-700 text-xs md:text-sm">Action</th>
                  </tr>
                </thead>
                <AnimatePresence>
                  <tbody>
                    {donations.map((donation, index) => (
                      <motion.tr
                        key={donation._id || index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="border-t border-emerald-50 hover:bg-emerald-50/50 transition-colors duration-200"
                      >
                        <td className="p-3 md:p-4">
                          <div className="font-medium text-emerald-800 text-sm md:text-base">{donation.foodName}</div>
                          {donation.category && (
                            <div className="text-xs md:text-sm text-emerald-600 mt-1">{donation.category}</div>
                          )}
                        </td>
                        <td className="p-3 md:p-4">
                          <div className="inline-flex items-center px-2 py-1 md:px-3 md:py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-medium text-xs md:text-sm">
                            {donation.quantity} {donation.unit || "pieces"}
                          </div>
                        </td>
                        <td className="p-3 md:p-4 text-emerald-700 text-sm md:text-base">{donation.location}</td>
                        <td className="p-3 md:p-4">
                          <div className="flex items-center gap-1 md:gap-2">
                            <div className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs md:text-sm font-semibold">
                              {(donation.donorId?.username || donation.donorName || "D").charAt(0).toUpperCase()}
                            </div>
                            <span className="text-emerald-800 text-sm md:text-base">
                              {donation.donorId?.username || donation.donorName || "Anonymous"}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 md:p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 md:px-3 md:py-1 rounded-full text-xs font-medium border ${getStatusColor(donation.status)}`}>
                            {donation.status}
                          </span>
                        </td>
                        <td className="p-3 md:p-4">
                          {donation.status === "available" && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => openModal(donation)}
                              className="flex items-center gap-1 md:gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-3 py-1.5 md:px-4 md:py-2.5 rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow hover:shadow-md font-medium text-xs md:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={submitting}
                            >
                              <FaTruck className="w-3 h-3 md:w-4 md:h-4" />
                              <span>Request Pickup</span>
                            </motion.button>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </AnimatePresence>
              </motion.table>
            )}
          </div>

          {/* Footer */}
          {donations.length > 0 && (
            <div className="p-3 md:p-4 border-t border-emerald-100 bg-emerald-50">
              <p className="text-xs md:text-sm text-emerald-600 text-center">
                Showing {donations.length} available donation{donations.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Pickup Request Modal */}
      <AnimatePresence>
        {showModal && selectedDonation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 md:p-4 z-50"
            onClick={closeModal}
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
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 md:p-5 lg:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-white">
                      Pickup Request
                    </h3>
                    <p className="text-emerald-100 mt-1 text-sm md:text-base">For: {selectedDonation.foodName}</p>
                  </div>
                  <button
                    onClick={closeModal}
                    disabled={submitting}
                    className="text-white/80 hover:text-white disabled:opacity-50 text-lg md:text-xl"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-4 md:p-5 lg:p-6">
                {/* Donation Details */}
                <div className="mb-4 md:mb-5 lg:mb-6 bg-emerald-50 p-3 md:p-4 rounded-lg md:rounded-xl">
                  <h4 className="font-semibold text-emerald-800 mb-2 text-sm md:text-base">Donation Details</h4>
                  <div className="grid grid-cols-2 gap-2 md:gap-3 text-xs md:text-sm">
                    <div>
                      <span className="text-emerald-600">Quantity:</span>
                      <span className="ml-1 md:ml-2 font-medium">{selectedDonation.quantity} {selectedDonation.unit || "pieces"}</span>
                    </div>
                    <div>
                      <span className="text-emerald-600">Location:</span>
                      <span className="ml-1 md:ml-2 font-medium">{selectedDonation.location}</span>
                    </div>
                    <div>
                      <span className="text-emerald-600">Donor:</span>
                      <span className="ml-1 md:ml-2 font-medium">
                        {selectedDonation.donorId?.username || selectedDonation.donorName || "Anonymous"}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-600">Status:</span>
                      <span className="ml-1 md:ml-2 font-medium capitalize">{selectedDonation.status}</span>
                    </div>
                  </div>
                  
                  {/* NGO Information */}
                  <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-emerald-200">
                    <h4 className="font-semibold text-emerald-800 mb-2 text-sm md:text-base">Your NGO Information</h4>
                    <div>
                      <span className="text-emerald-600">NGO Name:</span>
                      <span className="ml-1 md:ml-2 font-medium">{user?.organizationName || user?.username || "Your Organization"}</span>
                    </div>
                  </div>
                </div>

                {/* Note Field */}
                <div className="mb-4 md:mb-5 lg:mb-6">
                  <label className="block text-emerald-800 font-medium mb-2 text-sm md:text-base">
                    <span>Add a note </span>
                    <span className="text-red-500">*</span>
                    <span className="text-xs text-gray-500 ml-1 md:ml-2">(Required)</span>
                  </label>
                  <textarea
                    placeholder="Enter pickup instructions, preferred time, contact details, etc."
                    className={`w-full border rounded-lg md:rounded-xl p-2 md:p-3 focus:outline-none focus:ring-2 transition-all duration-200 text-sm md:text-base ${
                      formError 
                        ? "border-red-300 focus:ring-red-500" 
                        : "border-emerald-200 focus:ring-emerald-500 focus:border-transparent"
                    }`}
                    rows="4"
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      if (formError) setFormError("");
                    }}
                    disabled={submitting}
                  />
                  {formError && (
                    <div className="mt-2 flex items-start gap-1 md:gap-2 text-red-600 text-xs md:text-sm bg-red-50 p-2 rounded-lg">
                      <FaExclamationTriangle className="w-3 h-3 md:w-4 md:h-4 mt-0.5 flex-shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 md:gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={closeModal}
                    disabled={submitting}
                    className="flex-1 px-3 py-2 md:px-4 md:py-3 border-2 border-emerald-200 text-emerald-700 rounded-lg md:rounded-xl font-medium hover:bg-emerald-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={sendPickupRequest}
                    disabled={!note.trim() || submitting}
                    className="flex-1 px-3 py-2 md:px-4 md:py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg md:rounded-xl font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 md:gap-2 text-sm md:text-base"
                  >
                    {submitting ? (
                      <>
                        <FaSpinner className="w-3 h-3 md:w-4 md:h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <FaTruck className="w-3 h-3 md:w-4 md:h-4" />
                        <span>Send Request</span>
                      </>
                    )}
                  </motion.button>
                </div>

                {/* Help Text */}
                <p className="text-xs md:text-sm text-gray-500 mt-3 md:mt-4 text-center">
                  The donor will be notified and can approve or reject your request.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PickupRequests;