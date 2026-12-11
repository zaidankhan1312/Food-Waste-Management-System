import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Utensils,
  Package,
  MapPin,
  User,
  Calendar,
  Clock,
  Filter,
  Search,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock4,
  Leaf,
  Shield,
  Truck
} from "lucide-react";

const AvailableDonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDonation, setSelectedDonation] = useState(null);

  // 🔹 FETCH AVAILABLE DONATIONS
  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3000/api/donations"
        );
        setDonations(res.data.donations);
      } catch (err) {
        setError(err.response?.data?.msg || "Failed to load donations");
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  // 🔹 STATUS BADGE STYLE
  const getStatusStyle = (status) => {
    switch (status) {
      case "available":
        return "bg-emerald-500/90 text-white border border-emerald-600";
      case "requested":
        return "bg-yellow-500/90 text-white border border-yellow-600";
      case "picked_up":
        return "bg-blue-500/90 text-white border border-blue-600";
      case "expired":
        return "bg-red-500/90 text-white border border-red-600";
      default:
        return "bg-gray-500/90 text-white border border-gray-600";
    }
  };

  // 🔹 STATUS ICON
  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return <CheckCircle className="w-4 h-4 text-emerald-300" />;
      case "requested":
        return <Clock className="w-4 h-4 text-yellow-300" />;
      case "picked_up":
        return <Truck className="w-4 h-4 text-blue-300" />;
      case "expired":
        return <XCircle className="w-4 h-4 text-red-300" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-300" />;
    }
  };

  // 🔹 FILTERED DONATIONS
  const filteredDonations = donations
    .filter(donation => {
      if (searchTerm === "") return true;
      return (
        donation.foodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.donorId?.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .filter(donation => statusFilter === "all" || donation.status === statusFilter);

  if (loading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-white/20">
          <div className="w-16 h-16 border-4 border-emerald-500/50 border-t-emerald-400 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-white text-lg text-center">Loading donations...</p>
          <p className="text-sm text-white/70 text-center">Fetching available food donations</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl shadow-lg max-w-md text-center border border-white/20">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Oops! Error occurred</h3>
          <p className="text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors border border-emerald-700 shadow-md hover:shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8 px-4"
      style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Light overlay - barely visible */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/5"></div>
      
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className=" text-4xl font-bold text-gray-200 mb-2">
            Available Donations
          </h1>
          <p className="text-lg text-gray-200">
            Find and track food donations ready for distribution
          </p>
        </div>

        {/* Stats Cards - Light glass effect */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/90 hover:bg-white/90 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Donations</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{donations.length}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl border border-emerald-200">
                <Package className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/90 hover:bg-white/90 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {donations.filter(d => d.status === 'available').length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl border border-green-200">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/90 hover:bg-white/90 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Requested</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {donations.filter(d => d.status === 'requested').length}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-xl border border-yellow-200">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/90 hover:bg-white/90 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Picked Up</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {donations.filter(d => d.status === 'picked_up').length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl border border-blue-200">
                <Truck className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Controls - Light glass effect */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-hover:text-emerald-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Search donations by food name, category, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-800 placeholder-gray-500 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300 hover:border-emerald-400"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="relative group">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none pl-4 pr-10 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-800 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300 hover:border-emerald-400 cursor-pointer"
                >
                  <option value="all" className="bg-white text-gray-800">All Status</option>
                  <option value="available" className="bg-white text-gray-800">Available</option>
                  <option value="requested" className="bg-white text-gray-800">Requested</option>
                  <option value="picked_up" className="bg-white text-gray-800">Picked Up</option>
                  <option value="expired" className="bg-white text-gray-800">Expired</option>
                </select>
                <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              </div>
              
              <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:border-emerald-400 hover:bg-white">
                  <Download className="w-4 h-4" />
                  <span className="hidden md:inline">Export</span>
                </button>
                <div className="absolute top-full mt-2 right-0 w-48 bg-white rounded-xl shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-10">
                  <button className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-t-xl transition-colors">
                    Export as CSV
                  </button>
                  <button className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-b-xl transition-colors">
                    Export as PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Donations Grid - No background images */}
        {filteredDonations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200">
            <Package className="w-20 h-20 text-gray-300 mb-4" />
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Donations Found</h3>
            <p className="text-gray-600 max-w-md text-center">
              {searchTerm ? `No results found for "${searchTerm}". Try a different search.` : "No donations are currently available."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDonations.map((donation) => (
              <div 
                key={donation._id}
                className="group relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden border border-gray-200 hover:bg-white hover:shadow-xl transition-all duration-300"
              >
                {/* Content Container */}
                <div className="p-6">
                  {/* Status Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(donation.status)}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(donation.status)}`}>
                        {donation.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm bg-gray-100 px-3 py-1 rounded-full border border-gray-200 text-gray-700">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(donation.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Food Name */}
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {donation.foodName}
                  </h3>

                  {/* Category */}
                  <div className="flex items-center gap-2 mb-4">
                    <Leaf className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 font-medium capitalize">{donation.category?.replace('_', ' ') || 'Uncategorized'}</span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Package className="w-4 h-4" />
                        <span>Quantity</span>
                      </div>
                      <p className="font-semibold text-gray-800">
                        {donation.quantity} {donation.unit}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock4 className="w-4 h-4" />
                        <span>Expires</span>
                      </div>
                      <p className="font-semibold text-gray-800">
                        {donation.expiryDate ? new Date(donation.expiryDate).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Location and Donor */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100">
                        <MapPin className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="font-medium text-gray-800 truncate">{donation.location || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100">
                        <User className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Donated By</p>
                        <p className="font-medium text-gray-800">{donation.donorId?.username || 'Anonymous'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  {donation.additionalInfo && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-sm italic text-gray-700 line-clamp-2">{donation.additionalInfo}</p>
                    </div>
                  )}
                </div>

                {/* Bottom Gradient Border */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Stats - Light glass effect */}
        <div className="mt-8 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-800">{filteredDonations.length}</span> donations displayed
              <span className="mx-2">•</span>
              <span className="font-medium text-emerald-600">
                {donations.filter(d => d.status === 'available').length}
              </span> currently available
            </div>
            <div className="flex items-center gap-3">
              <button className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-lg">
                <Shield className="w-4 h-4" />
                Request Donation
              </button>
              <button className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300 border border-gray-300">
                View All Stats
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailableDonations;