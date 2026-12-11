import { useEffect, useState } from "react";
import axios from "axios";
import {
  Building2,
  User,
  Mail,
  MapPin,
  Phone,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Search,
  Filter,
  Download,
  ChevronDown,
  ChevronUp,
  Shield,
  X,
  AlertCircle
} from "lucide-react";

const NgoList = () => {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortColumn, setSortColumn] = useState("organizationName");
  const [sortDirection, setSortDirection] = useState("asc");
  const [selectedNgo, setSelectedNgo] = useState(null);
  const [approvePopupOpen, setApprovePopupOpen] = useState(false);
  const [approvingNgo, setApprovingNgo] = useState(null);
  const [loadingApproval, setLoadingApproval] = useState(false);
  const [detailPopupOpen, setDetailPopupOpen] = useState(false);
  const [selectedNgoDetails, setSelectedNgoDetails] = useState(null);

  const fetchNGOs = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:3000/api/admin/ngos",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNgos(res.data.ngos);
    } catch (error) {
      console.error(
        "Failed to fetch NGOs:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNGOs();
  }, []);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "approved": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending": return <Clock className="w-4 h-4 text-yellow-500" />;
      case "rejected": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "approved": return "bg-green-100 text-green-700 border border-green-200";
      case "pending": return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      case "rejected": return "bg-red-100 text-red-700 border border-red-200";
      default: return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  const handleApproveClick = (ngo) => {
    setApprovingNgo(ngo);
    setApprovePopupOpen(true);
  };

  const handleApproveNGO = async () => {
    if (!approvingNgo) return;

    setLoadingApproval(true);
    try {
      const token = localStorage.getItem("token");
      
      // Use your existing approve endpoint
      await axios.put(
        `http://localhost:3000/api/admin/approve-ngo/${approvingNgo._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update local state
      setNgos(prevNgos => 
        prevNgos.map(ngo => 
          ngo._id === approvingNgo._id 
            ? { ...ngo, status: "approved" }
            : ngo
        )
      );

      setApprovePopupOpen(false);
      setApprovingNgo(null);
      
      alert("NGO approved successfully!");
      
    } catch (error) {
      console.error("Failed to approve NGO:", error.response?.data || error.message);
      alert(error.response?.data?.msg || "Failed to approve NGO. Please try again.");
    } finally {
      setLoadingApproval(false);
    }
  };

  const handleViewDetails = (ngo) => {
    setSelectedNgoDetails(ngo);
    setDetailPopupOpen(true);
  };

  const filteredNgos = ngos
    .filter(ngo => {
      if (searchTerm === "") return true;
      return (
        ngo.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ngo.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ngo.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ngo.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .filter(ngo => statusFilter === "all" || ngo.status === statusFilter)
    .sort((a, b) => {
      const aValue = a[sortColumn] || "";
      const bValue = b[sortColumn] || "";
      
      if (sortDirection === "asc") {
        return aValue.toString().localeCompare(bValue.toString());
      } else {
        return bValue.toString().localeCompare(aValue.toString());
      }
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fadeIn">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-emerald-200 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">Loading NGOs...</p>
          <p className="text-sm text-gray-400">Fetching organization data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      {/* Detail View Popup */}
      {detailPopupOpen && selectedNgoDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slideUp">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">NGO Details</h3>
                <p className="text-sm text-gray-500 mt-1">Complete information about {selectedNgoDetails.organizationName}</p>
              </div>
              <button
                onClick={() => setDetailPopupOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* Organization Info */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedNgoDetails.organizationName || "Unnamed Organization"}
                    </h3>
                    <p className="text-sm text-gray-500">@{selectedNgoDetails.username}</p>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <div className="flex items-center gap-3">
                  {getStatusIcon(selectedNgoDetails.status)}
                  <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(selectedNgoDetails.status)}`}>
                    {(selectedNgoDetails.status || "pending").toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Contact Information */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Contact Information
                </label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <Mail className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium text-gray-900">{selectedNgoDetails.email}</p>
                    </div>
                  </div>
                  {selectedNgoDetails.contactInfo && selectedNgoDetails.contactInfo !== "N/A" && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Phone className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="text-sm font-medium text-gray-900">{selectedNgoDetails.contactInfo}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Address
                </label>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg mt-1">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedNgoDetails.address || "Address not provided"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Registration Date */}
              {selectedNgoDetails.createdAt && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Registered On
                  </label>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedNgoDetails.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex items-center justify-end gap-3">
              <button
                onClick={() => setDetailPopupOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-300"
              >
                Close
              </button>
              <button
                onClick={() => handleApproveClick(selectedNgoDetails)}
                disabled={selectedNgoDetails.status === "approved"}
                className={`px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-all duration-300 flex items-center gap-2 ${
                  selectedNgoDetails.status === "approved"
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                Approve NGO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve NGO Popup */}
      {approvePopupOpen && approvingNgo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slideUp">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Approve NGO</h3>
                <p className="text-sm text-gray-500 mt-1">Confirm approval for {approvingNgo.organizationName}</p>
              </div>
              <button
                onClick={() => setApprovePopupOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* Current Status */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Status
                </label>
                <div className="flex items-center gap-3">
                  {getStatusIcon(approvingNgo.status)}
                  <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(approvingNgo.status)}`}>
                    {approvingNgo.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Warning Message */}
              {approvingNgo.status === "approved" ? (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">Already Approved</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        This NGO is already in "Approved" status. No action needed.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-emerald-800">Approval Action</p>
                      <p className="text-sm text-emerald-700 mt-1">
                        This will change the NGO status from <span className="font-semibold">{approvingNgo.status}</span> to <span className="font-semibold">APPROVED</span>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* NGO Details */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NGO Details
                </label>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{approvingNgo.organizationName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{approvingNgo.username}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{approvingNgo.email}</span>
                  </div>
                </div>
              </div>

              {/* Notes (Optional) */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Approval Notes (Optional)
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  rows="3"
                  placeholder="Add any notes about this approval..."
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex items-center justify-end gap-3">
              <button
                onClick={() => setApprovePopupOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-300"
                disabled={loadingApproval}
              >
                Cancel
              </button>
              <button
                onClick={handleApproveNGO}
                disabled={loadingApproval || approvingNgo.status === "approved"}
                className={`px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-all duration-300 flex items-center gap-2 ${
                  loadingApproval 
                    ? 'bg-emerald-400 cursor-not-allowed' 
                    : approvingNgo.status === "approved"
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {loadingApproval ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Approving...
                  </>
                ) : (
                  'Approve NGO'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              NGO Directory
            </h1>
            <p className="text-gray-500 mt-1">Manage and monitor all registered organizations</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-hover:text-emerald-500 transition-colors" />
              <input
                type="text"
                placeholder="Search NGOs by name, email, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300 hover:border-emerald-300"
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <div className="relative group">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300 hover:border-emerald-300 cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            
            <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-emerald-300 transition-all duration-300">
              <Filter className="w-4 h-4" />
              <span className="hidden md:inline">Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-white to-emerald-50 p-5 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total NGOs</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{ngos.length}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <Building2 className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white to-green-50 p-5 rounded-2xl border border-green-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {ngos.filter(n => n.status === 'approved').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white to-yellow-50 p-5 rounded-2xl border border-yellow-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {ngos.filter(n => n.status === 'pending').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-xl">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white to-blue-50 p-5 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {ngos.filter(n => n.status === 'approved').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Registered Organizations</h2>
            <div className="text-sm text-gray-500">
              Showing <span className="font-medium text-emerald-600">{filteredNgos.length}</span> of{" "}
              <span className="font-medium">{ngos.length}</span> NGOs
            </div>
          </div>
        </div>

        {/* Table with Fixed Height */}
        <div className="overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Table Head */}
              <div className="bg-gray-50 border-b border-gray-200">
                <div className="grid grid-cols-12 gap-4 px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <div 
                    className="col-span-6 lg:col-span-3 flex items-center gap-2 cursor-pointer hover:text-emerald-600 transition-colors"
                    onClick={() => handleSort("organizationName")}
                  >
                    <span>Organization</span>
                    {sortColumn === "organizationName" && (
                      sortDirection === "asc" ? 
                      <ChevronUp className="w-4 h-4" /> : 
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                  <div 
                    className="col-span-0 lg:col-span-3 hidden lg:flex items-center gap-2 cursor-pointer hover:text-emerald-600 transition-colors"
                    onClick={() => handleSort("email")}
                  >
                    <span>Contact Information</span>
                    {sortColumn === "email" && (
                      sortDirection === "asc" ? 
                      <ChevronUp className="w-4 h-4" /> : 
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                  <div 
                    className="col-span-0 lg:col-span-2 hidden lg:flex items-center gap-2 cursor-pointer hover:text-emerald-600 transition-colors"
                  >
                    <span>Address</span>
                  </div>
                  <div 
                    className="col-span-0 lg:col-span-2 hidden lg:flex items-center gap-2 cursor-pointer hover:text-emerald-600 transition-colors"
                    onClick={() => handleSort("status")}
                  >
                    <span>Status</span>
                    {sortColumn === "status" && (
                      sortDirection === "asc" ? 
                      <ChevronUp className="w-4 h-4" /> : 
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                  <div className="col-span-6 lg:col-span-2 text-right">Actions</div>
                </div>
              </div>

              {/* Table Body with Fixed Height and Scroll */}
              <div className="overflow-y-auto" style={{ maxHeight: '500px' }}>
                {filteredNgos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                    <Building2 className="w-20 h-20 text-gray-300 mb-4 animate-bounce" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No NGOs Found</h3>
                    <p className="text-gray-500 max-w-md">
                      {searchTerm ? `No results found for "${searchTerm}". Try a different search.` : "No NGOs are currently registered."}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredNgos.map((ngo, index) => (
                      <div 
                        key={ngo._id} 
                        className={`grid grid-cols-12 gap-4 px-6 py-5 hover:bg-emerald-50/50 transition-all duration-300 ${selectedNgo === ngo._id ? 'bg-emerald-50' : ''}`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {/* Organization */}
                        <div className="col-span-6 lg:col-span-3">
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0">
                              <div className="relative">
                                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg lg:rounded-xl flex items-center justify-center shadow-lg">
                                  <Building2 className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 lg:w-5 lg:h-5 bg-white rounded-full border-2 border-white flex items-center justify-center">
                                  <User className="w-2 h-2 lg:w-3 lg:h-3 text-emerald-600" />
                                </div>
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-gray-900 text-sm lg:text-base group-hover:text-emerald-700 transition-colors truncate">
                                {ngo.organizationName || "Unnamed Organization"}
                              </h3>
                              <div className="flex items-center gap-2 mt-1 text-xs lg:text-sm text-gray-500">
                                <User className="w-3 h-3" />
                                <span className="truncate">{ngo.username}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Contact Information - LG and above */}
                        <div className="col-span-0 lg:col-span-3 hidden lg:block">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              <span className="truncate text-gray-700 hover:text-emerald-600 transition-colors cursor-pointer">
                                {ngo.email}
                              </span>
                            </div>
                            {ngo.contactInfo && ngo.contactInfo !== "N/A" && (
                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                <span className="text-gray-700">{ngo.contactInfo}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Address - LG and above */}
                        <div className="col-span-0 lg:col-span-2 hidden lg:block">
                          <div className="flex items-start gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700 line-clamp-2">
                              {ngo.address || "Address not provided"}
                            </span>
                          </div>
                        </div>

                        {/* Status - LG and above */}
                        <div className="col-span-0 lg:col-span-2 hidden lg:block">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(ngo.status)}
                            <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColor(ngo.status)}`}>
                              {(ngo.status || "pending").toUpperCase()}
                            </span>
                          </div>
                        </div>

                        {/* Details Button - Below LG */}
                        <div className="col-span-3 lg:hidden flex items-center justify-center">
                          <button
                            onClick={() => handleViewDetails(ngo)}
                            className="px-3 py-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all duration-300 border border-emerald-200 flex items-center gap-1 whitespace-nowrap"
                          >
                            <Eye className="w-3 h-3 flex-shrink-0" />
                            <span className="hidden xs:inline">Details</span>
                          </button>
                        </div>

                        {/* Actions */}
                        <div className="col-span-3 lg:col-span-2">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewDetails(ngo)}
                              className="p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all duration-300 hover:scale-110 hidden lg:block"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleApproveClick(ngo)}
                              className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 ${
                                ngo.status === "approved"
                                  ? "text-gray-400 cursor-not-allowed hover:bg-gray-100"
                                  : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100"
                              }`}
                              title={ngo.status === "approved" ? "Already Approved" : "Approve NGO"}
                              disabled={ngo.status === "approved"}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NgoList;