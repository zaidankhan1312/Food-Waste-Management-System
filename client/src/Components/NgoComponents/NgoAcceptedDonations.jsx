import React, { useEffect, useState } from "react";
import { 
  FaTruck,
  FaCheckCircle,
  FaSpinner,
  FaAppleAlt,
  FaBreadSlice,
  FaCarrot,
  FaCheese,
  FaDrumstickBite,
  FaFish,
  FaEgg,
  FaWineBottle,
  FaUtensils,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaWeight,
  FaPhone,
  FaEnvelope,
  FaUser,
  FaClock,
  FaExclamationTriangle,
  FaBoxOpen,
  FaInfoCircle,
  FaHistory,
  FaTimes,
  FaSearch,
  FaFilter
} from "react-icons/fa";
import { LuBanana } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";
import img1 from '../../assets/33.avif'

const NgoAcceptedDonations = ({ token: propToken }) => {
  const [token, setToken] = useState(propToken);
  const [assignedRequests, setAssignedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState(null);

  /* ================= GET TOKEN FROM STORAGE ================= */
  useEffect(() => {
    if (!token) {
      const storedToken = localStorage.getItem('token') || 
                         sessionStorage.getItem('token');
      
      if (storedToken) {
        setToken(storedToken);
      } else {
        setError("Please log in to access assigned pickups");
        setLoading(false);
      }
    }
  }, [token]);

  /* ================= FETCH ASSIGNED DONATIONS ================= */
  useEffect(() => {
    if (token) {
      fetchAssignedDonations();
    }
  }, [token, retryCount]);

  const fetchAssignedDonations = async () => {
    if (!token) {
      setError("Authentication token is missing. Please log in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");
    
    try {
      const response = await fetch("http://localhost:3000/api/donations/assigned", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        setToken(null);
        throw new Error("Session expired. Please log in again.");
      }
      
      if (response.status === 403) {
        throw new Error("Access denied. NGO access required.");
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.msg || data.message || `Failed to load data: ${response.status}`);
      }
      
      let requests = [];
      if (data.assignedRequests) {
        requests = data.assignedRequests;
      } else if (data.requests) {
        requests = data.requests;
      } else if (data.pickupRequests) {
        requests = data.pickupRequests.filter(req => req.status === "assigned");
      } else if (Array.isArray(data)) {
        requests = data.filter(req => req.status === "assigned");
      }
      
      setAssignedRequests(requests);
      
    } catch (err) {
      if (err.message.includes("404")) {
        try {
          await fetchAlternativeEndpoint();
          return;
        } catch (fallbackErr) {
          setError(fallbackErr.message);
        }
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAlternativeEndpoint = async () => {
    const response = await fetch("http://localhost:3000/api/donations/requests", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Alternative endpoint failed: ${response.status}`);
    }

    const data = await response.json();
    
    const assignedRequests = data.requests?.filter(req => req.status === "assigned") || 
                           data.pickupRequests?.filter(req => req.status === "assigned") || [];
    
    setAssignedRequests(assignedRequests);
  };

  /* ================= MARK AS PICKED UP ================= */
  const markAsPickedUp = async (requestId) => {
    if (!requestId || !token) {
      setError("Authentication required. Please log in again.");
      return;
    }

    setProcessingId(requestId);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`http://localhost:3000/api/donations/requests/${requestId}/respond`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "complete" }),
      });

      if (response.status === 401) {
        throw new Error("Session expired. Please log in again.");
      }

      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.msg || `Failed to update: ${response.status}`);
      }

      setAssignedRequests(prev => prev.filter(request => request._id !== requestId));
      setSelectedRequest(null);
      setSuccessMessage("Food item successfully marked as picked up!");

      setTimeout(() => setSuccessMessage(""), 3000);

    } catch (err) {
      setError(`${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  /* ================= FILTER AND SEARCH ================= */
  const filteredRequests = assignedRequests.filter(request => {
    const matchesSearch = searchTerm === "" || 
      request.donationId?.foodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.donationId?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.donationId?.donorId?.username?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === "all" || 
      request.donationId?.category?.toLowerCase() === filterCategory.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  /* ================= GET FOOD ICON ================= */
  const getFoodIcon = (foodName, foodType) => {
    const name = (foodName || "").toLowerCase();
    const type = (foodType || "").toLowerCase();
    
    if (name.includes("banana") || name.includes("fruit") || type.includes("fruit")) 
      return <LuBanana className="w-4 h-4 text-yellow-500" />;
    if (name.includes("apple") || name.includes("orange")) 
      return <FaAppleAlt className="w-4 h-4 text-red-500" />;
    if (name.includes("bread") || name.includes("bakery") || type.includes("bakery")) 
      return <FaBreadSlice className="w-4 h-4 text-amber-700" />;
    if (name.includes("vegetable") || name.includes("carrot") || type.includes("vegetable")) 
      return <FaCarrot className="w-4 h-4 text-orange-500" />;
    if (name.includes("cheese") || name.includes("dairy") || type.includes("dairy")) 
      return <FaCheese className="w-4 h-4 text-yellow-300" />;
    if (name.includes("chicken") || name.includes("meat") || type.includes("meat")) 
      return <FaDrumstickBite className="w-4 h-4 text-rose-600" />;
    if (name.includes("fish") || name.includes("seafood") || type.includes("seafood")) 
      return <FaFish className="w-4 h-4 text-blue-400" />;
    if (name.includes("egg")) 
      return <FaEgg className="w-4 h-4 text-amber-200" />;
    if (name.includes("beverage") || name.includes("drink") || type.includes("beverage")) 
      return <FaWineBottle className="w-4 h-4 text-emerald-400" />;
    
    return <FaUtensils className="w-4 h-4 text-emerald-500" />;
  };

  /* ================= GET CATEGORY COLOR ================= */
  const getCategoryColor = (category) => {
    switch((category || "").toLowerCase()) {
      case 'fruit': return 'bg-green-100 text-green-700';
      case 'vegetable': return 'bg-lime-100 text-lime-700';
      case 'dairy': return 'bg-cyan-100 text-cyan-700';
      case 'meat': return 'bg-rose-100 text-rose-700';
      case 'bakery': return 'bg-amber-100 text-amber-700';
      case 'seafood': return 'bg-sky-100 text-sky-700';
      case 'beverage': return 'bg-violet-100 text-violet-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  /* ================= FORMAT DATE ================= */
  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit'
      });
    } catch {
      return "Recently";
    }
  };

  /* ================= CALCULATE EXPIRY STATUS ================= */
  const getExpiryStatus = (expirationDate) => {
    if (!expirationDate) return { status: 'unknown', color: 'text-gray-500' };
    
    const today = new Date();
    const expiry = new Date(expirationDate);
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'expired', color: 'text-red-500' };
    if (diffDays <= 2) return { status: 'urgent', color: 'text-orange-500' };
    if (diffDays <= 7) return { status: 'soon', color: 'text-yellow-500' };
    return { status: 'good', color: 'text-green-500' };
  };

  /* ================= RENDER CONTENT ================= */
  const renderContent = () => {
    if (!token) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Authentication Required</h3>
            <p className="text-gray-600 text-sm mb-5">Please log in to access your assigned food pickups</p>
            <button
              onClick={() => window.location.href = '/login'}
              className="w-full bg-emerald-500 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-600 transition-colors text-sm"
            >
              Go to Login
            </button>
          </div>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <FaSpinner className="w-10 h-10 text-emerald-500 animate-spin" />
          <p className="mt-3 text-white text-sm">Loading assigned donations...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
            <FaExclamationTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800 mb-2 text-center">Error Loading Data</h3>
            <p className="text-gray-600 text-sm mb-5 text-center">{error}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setRetryCount(prev => prev + 1)}
                className="flex-1 bg-emerald-500 text-white py-2 rounded-lg font-medium hover:bg-emerald-600 transition-colors text-sm"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 bg-gray-500 text-white py-2 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm"
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (filteredRequests.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full text-center">
            <FaBoxOpen className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-800 mb-2">No Assigned Pickups</h3>
            <p className="text-gray-600 text-sm mb-5">
              You don't have any assigned food pickups at the moment.
            </p>
            <button
              onClick={() => setRetryCount(prev => prev + 1)}
              className="w-full bg-emerald-500 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-600 transition-colors text-sm"
            >
              Check for New Pickups
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-5 bg-green-500/20 backdrop-blur-sm border border-green-300/50 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <FaCheckCircle className="text-green-500 flex-shrink-0 text-sm" />
              <p className="text-white font-medium text-sm">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search food, location, or donor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-white/70 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/70 text-sm" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="pl-8 pr-8 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                >
                  <option value="all" className="text-gray-800">All Categories</option>
                  <option value="fruit" className="text-gray-800">Fruits</option>
                  <option value="vegetable" className="text-gray-800">Vegetables</option>
                  <option value="dairy" className="text-gray-800">Dairy</option>
                  <option value="meat" className="text-gray-800">Meat</option>
                  <option value="bakery" className="text-gray-800">Bakery</option>
                  <option value="seafood" className="text-gray-800">Seafood</option>
                  <option value="beverage" className="text-gray-800">Beverages</option>
                </select>
                <FaFilter className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-white/70 text-xs" />
              </div>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterCategory("all");
                }}
                className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white font-medium hover:bg-white/30 transition-colors text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-3 min-w-[120px]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-xs">Total Pickups</p>
                <p className="text-xl font-bold text-white">{filteredRequests.length}</p>
              </div>
              <FaTruck className="text-white/70 text-sm" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-3 min-w-[120px]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-xs">Ready Today</p>
                <p className="text-xl font-bold text-white">
                  {filteredRequests.filter(r => 
                    new Date(r.assignedAt).toDateString() === new Date().toDateString()
                  ).length}
                </p>
              </div>
              <FaCalendarAlt className="text-white/70 text-sm" />
            </div>
          </div>
        </div>

        {/* Assigned Food Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredRequests.map((request, index) => (
            <div
              key={request._id || index}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg overflow-hidden hover:bg-white/15 transition-colors flex flex-col group"
            >
              {/* Card Header */}
              <div className="p-3 border-b border-white/10">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-white/20 rounded-lg">
                      {getFoodIcon(request.donationId?.foodName, request.donationId?.category)}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm truncate max-w-[120px]">
                        {request.donationId?.foodName || "Food Item"}
                      </h3>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getCategoryColor(request.donationId?.category)}`}>
                        {request.donationId?.category || "Uncategorized"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="p-1.5 text-white/70 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <FaInfoCircle className="text-sm" />
                  </button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-3 flex-1">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <FaMapMarkerAlt className="text-white/70 text-xs flex-shrink-0" />
                    <p className="text-xs text-white truncate">
                      {request.donationId?.location?.split(',')[0] || "Location not specified"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FaWeight className="text-white/70 text-xs flex-shrink-0" />
                    <p className="text-xs text-white">
                      {request.donationId?.quantity} {request.donationId?.unit || "units"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FaCalendarAlt className="text-white/70 text-xs flex-shrink-0" />
                    <p className="text-xs text-white">
                      {formatDate(request.assignedAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-3 border-t border-white/10">
                <button
                  onClick={() => markAsPickedUp(request._id)}
                  disabled={processingId === request._id}
                  className="w-full flex items-center justify-center gap-1.5 bg-emerald-500/80 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {processingId === request._id ? (
                    <>
                      <FaSpinner className="animate-spin text-sm" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <FaCheckCircle className="text-sm" />
                      Mark as Picked Up
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Background Image with Overlay */}
      <div className="relative min-h-screen">
        <div className="absolute inset-0 z-0">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('${img1}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              top: '4px',
              bottom: '4px',
              left: '4px',
              right: '4px',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-gray-900/50 to-transparent" />
          </div>
        </div>

        <div className="relative z-10 min-h-screen">
          {/* Header */}
          <div className="pt-8 pb-5 px-4 sm:pt-10 sm:pb-6">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-5 sm:mb-6">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3">
                  Assigned Pickups
                </h1>
                <p className="text-base sm:text-lg text-white/80 px-2">
                  Manage and track your assigned food donations
                </p>
              </div>

              <div className="flex justify-center mb-5 sm:mb-6">
                <button
                  onClick={() => setRetryCount(prev => prev + 1)}
                  className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white font-medium hover:bg-white/30 transition-colors text-sm"
                >
                  <FaHistory className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Refresh Data</span>
                  <span className="sm:hidden">Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content Container */}
          <div className="px-3 sm:px-4 pb-8 sm:pb-10">
            <div className="max-w-7xl mx-auto">
              <div className="mb-5 sm:mb-6 px-2">
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-1 sm:mb-2">
                  Your Assigned Food Pickups
                </h2>
                <p className="text-white/80 text-sm sm:text-base">
                  Ready for collection from donors
                </p>
              </div>

              <div className="px-1 sm:px-0">
                {renderContent()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
            <div 
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setSelectedRequest(null)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto mx-2 sm:mx-4"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 rounded-lg">
                      {getFoodIcon(selectedRequest.donationId?.foodName, selectedRequest.donationId?.category)}
                    </div>
                    <div className="max-w-[calc(100%-60px)]">
                      <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                        {selectedRequest.donationId?.foodName || "Food Item"}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(selectedRequest.donationId?.category)}`}>
                          {selectedRequest.donationId?.category || "Uncategorized"}
                        </span>
                        {selectedRequest.donationId?.expirationDate && (
                          <span className={`text-xs font-medium ${getExpiryStatus(selectedRequest.donationId.expirationDate).color}`}>
                            <FaClock className="inline mr-0.5 text-xs" />
                            {getExpiryStatus(selectedRequest.donationId.expirationDate).status === 'expired' ? 'Expired' : 
                             getExpiryStatus(selectedRequest.donationId.expirationDate).status === 'urgent' ? 'Expires Soon' :
                             getExpiryStatus(selectedRequest.donationId.expirationDate).status === 'soon' ? 'Expiring' : 'Fresh'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="p-1 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                  >
                    <FaTimes className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 mb-1">Location</h3>
                      <div className="flex items-start gap-1.5">
                        <FaMapMarkerAlt className="text-emerald-500 mt-0.5 text-sm flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 text-sm truncate">
                            {selectedRequest.donationId?.location?.split(',')[0] || "Location not specified"}
                          </p>
                          {selectedRequest.donationId?.location?.includes(',') && (
                            <p className="text-gray-500 text-xs mt-0.5 truncate">
                              {selectedRequest.donationId?.location?.split(',').slice(1).join(',').trim()}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-medium text-gray-500 mb-1">Quantity</h3>
                      <div className="flex items-center gap-1.5">
                        <FaWeight className="text-emerald-500 text-sm" />
                        <p className="font-medium text-gray-800 text-sm">
                          {selectedRequest.donationId?.quantity} {selectedRequest.donationId?.unit || "units"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-medium text-gray-500 mb-1">Assigned On</h3>
                      <div className="flex items-center gap-1.5">
                        <FaCalendarAlt className="text-emerald-500 text-sm" />
                        <p className="font-medium text-gray-800 text-sm">
                          {formatDate(selectedRequest.assignedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedRequest.donationId?.donorId && (
                      <div>
                        <h3 className="text-xs font-medium text-gray-500 mb-1">Donor Information</h3>
                        <div className="flex items-start gap-1.5">
                          <FaUser className="text-emerald-500 mt-0.5 text-sm flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-800 text-sm truncate">
                              {selectedRequest.donationId.donorId.username || "Anonymous Donor"}
                            </p>
                            {selectedRequest.donationId.donorId.organizationName && (
                              <p className="text-gray-500 text-xs mt-0.5 truncate">
                                {selectedRequest.donationId.donorId.organizationName}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedRequest.donationId?.contactInfo && (
                      <div>
                        <h3 className="text-xs font-medium text-gray-500 mb-1">Contact</h3>
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <FaPhone className="text-emerald-500 text-sm flex-shrink-0" />
                            <p className="text-gray-700 text-sm truncate">{selectedRequest.donationId.contactInfo.phone}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <FaEnvelope className="text-emerald-500 text-sm flex-shrink-0" />
                            <p className="text-gray-700 text-sm truncate">{selectedRequest.donationId.contactInfo.email}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {selectedRequest.donationId?.description && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">Description</h3>
                    <div className="bg-gray-50 rounded-lg p-2.5">
                      <p className="text-gray-600 italic text-sm">
                        "{selectedRequest.donationId.description}"
                      </p>
                    </div>
                  </div>
                )}

                {selectedRequest.note && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">Your Request Note</h3>
                    <div className="bg-gray-50 rounded-lg p-2.5">
                      <p className="text-gray-600 italic text-sm">
                        "{selectedRequest.note}"
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 sm:p-5">
                <button
                  onClick={() => markAsPickedUp(selectedRequest._id)}
                  disabled={processingId === selectedRequest._id}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {processingId === selectedRequest._id ? (
                    <>
                      <FaSpinner className="animate-spin text-sm" />
                      Updating Status...
                    </>
                  ) : (
                    <>
                      <FaCheckCircle className="text-sm" />
                      ✓ Mark as Picked Up
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NgoAcceptedDonations;