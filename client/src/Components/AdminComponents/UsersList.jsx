import { useEffect, useState } from "react";
import axios from "axios";
import { 
  User, 
  Mail, 
  Shield, 
  Trash2, 
  Search,
  UserX,
  CheckCircle,
  XCircle,
  Phone,
  Calendar,
  Eye,
  Building
} from "lucide-react";

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailPopupOpen, setDetailPopupOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data.users);
    } catch (err) {
      console.error("Failed to fetch users:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((u) => u._id !== id));
      if (selectedUser && selectedUser._id === id) {
        setSelectedUser(null);
        setDetailPopupOpen(false);
      }
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setDetailPopupOpen(true);
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role) => {
    const colors = {
      admin: "bg-purple-100 text-purple-700 border-purple-200",
      donor: "bg-emerald-100 text-emerald-700 border-emerald-200",
      ngo: "bg-blue-100 text-blue-700 border-blue-200"
    };
    return colors[role] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* User Details Popup */}
      {detailPopupOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-emerald-500 to-teal-600 rounded-t-xl">
              <div>
                <h3 className="text-lg font-semibold text-white">User Details</h3>
                <p className="text-emerald-100 text-sm mt-1">Complete information about {selectedUser.username}</p>
              </div>
              <button
                onClick={() => setDetailPopupOpen(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* User Info */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="font-semibold text-white text-lg">
                      {selectedUser.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedUser.username}
                    </h3>
                    <p className="text-sm text-gray-500">User ID: {selectedUser._id.substring(0, 8)}...</p>
                  </div>
                </div>
              </div>

              {/* Role */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className={`px-4 py-2 rounded-full text-sm font-medium ${getRoleBadge(selectedUser.role)}`}>
                    {selectedUser.role.toUpperCase()}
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
                      <p className="text-sm font-medium text-gray-900">{selectedUser.email}</p>
                    </div>
                  </div>
                  {selectedUser.contactInfo && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Phone className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Contact Info</p>
                        <p className="text-sm font-medium text-gray-900">{selectedUser.contactInfo}</p>
                      </div>
                    </div>
                  )}
                  {selectedUser.address && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Phone className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Address</p>
                        <p className="text-sm font-medium text-gray-900">{selectedUser.address}</p>
                      </div>
                    </div>
                  )}
                  {selectedUser.organizationName && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Building className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Organization</p>
                        <p className="text-sm font-medium text-gray-900">{selectedUser.organizationName}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Registration Date */}
              {selectedUser.createdAt && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Registration Date
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(selectedUser.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Status - Only show for NGOs (role === 'ngo') */}
              {selectedUser.role === 'ngo' && selectedUser.status && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Approval Status
                  </label>
                  <div className="flex items-center gap-3">
                    {selectedUser.status === 'approved' ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-yellow-500" />
                    )}
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                      selectedUser.status === 'approved' 
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                    }`}>
                      {selectedUser.status === 'approved' ? 'APPROVED' : 'PENDING APPROVAL'}
                    </span>
                  </div>
                  {selectedUser.status === 'pending' && (
                    <p className="text-xs text-yellow-600 mt-2 ml-7">
                      ⚠️ This NGO needs admin approval to start operations
                    </p>
                  )}
                </div>
              )}

              {/* For Donors and Admins - Show verified badge instead */}
              {selectedUser.role !== 'ngo' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Status
                  </label>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-700 border border-green-200">
                      VERIFIED
                    </span>
                  </div>
                  <p className="text-xs text-green-600 mt-2 ml-7">
                    ✓ Account is automatically verified
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl flex items-center justify-between gap-3">
              <button
                onClick={() => setDetailPopupOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-300"
              >
                Close
              </button>
              <button
                onClick={() => deleteUser(selectedUser._id)}
                className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-all duration-300 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            User Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage all registered users and their permissions</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-hover:text-emerald-500 transition-colors" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent w-full md:w-64 hover:border-emerald-300 transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="bg-gradient-to-br from-white to-emerald-50 p-5 rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Users</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{users.length}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <User className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white to-purple-50 p-5 rounded-xl shadow-sm border border-purple-100 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Admins</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {users.filter(u => u.role === 'admin').length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-xl">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-yellow-50 p-5 rounded-xl shadow-sm border border-yellow-100 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Pending NGOs</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {users.filter(u => u.role === 'ngo' && u.status === 'pending').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-xl">
              <Building className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800">Registered Users</h2>
            <div className="text-sm text-gray-500">
              Showing <span className="font-medium text-emerald-600">{filteredUsers.length}</span> of{" "}
              <span className="font-medium">{users.length}</span> users
            </div>
          </div>
        </div>

        {/* Table with Fixed Height */}
        <div className="overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Table Head */}
              <div className="bg-gray-50 border-b border-gray-200">
                <div className="grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <div className="col-span-6 lg:col-span-3">User</div>
                  <div className="col-span-0 lg:col-span-3 hidden lg:block">Email</div>
                  <div className="col-span-0 lg:col-span-2 hidden lg:block">Role</div>
                  <div className="col-span-0 lg:col-span-2 hidden lg:block">Status</div>
                  <div className="col-span-6 lg:col-span-2 text-right">Actions</div>
                </div>
              </div>

              {/* Table Body with Fixed Height and Scroll */}
              <div className="overflow-y-auto" style={{ maxHeight: '500px' }}>
                {filteredUsers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                    <UserX className="w-16 h-16 text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Users Found</h3>
                    <p className="text-gray-500 text-sm max-w-md">
                      {searchTerm ? `No results found for "${searchTerm}". Try a different search.` : "No users are currently registered."}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredUsers.map((user, index) => (
                      <div 
                        key={user._id} 
                        className={`grid grid-cols-12 gap-4 px-5 py-4 hover:bg-emerald-50/30 transition-all duration-300`}
                      >
                        {/* User */}
                        <div className="col-span-6 lg:col-span-3">
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              <div className="relative">
                                <div className="w-9 h-9 lg:w-10 lg:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg lg:rounded-xl flex items-center justify-center shadow-md">
                                  <span className="font-semibold text-white text-sm lg:text-base">
                                    {user.username.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-gray-800 text-sm lg:text-base truncate">
                                {user.username}
                              </h3>
                              <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                                <span className="truncate">ID: {user._id.substring(0, 8)}...</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Email - LG and above */}
                        <div className="col-span-0 lg:col-span-3 hidden lg:block">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="truncate text-gray-600 hover:text-emerald-600 transition-colors cursor-pointer">
                              {user.email}
                            </span>
                          </div>
                        </div>

                        {/* Role - LG and above */}
                        <div className="col-span-0 lg:col-span-2 hidden lg:block">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getRoleBadge(user.role)}`}>
                            {user.role.toUpperCase()}
                          </span>
                        </div>

                        {/* Status Column - Only for NGOs, otherwise show "Verified" */}
                        <div className="col-span-0 lg:col-span-2 hidden lg:block">
                          {user.role === 'ngo' ? (
                            <div className="flex items-center gap-2">
                              {user.status === 'approved' ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <XCircle className="w-4 h-4 text-yellow-500" />
                              )}
                              <span className="text-sm text-gray-600">
                                {user.status === 'approved' ? 'Approved' : 'Pending'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-gray-600">Verified</span>
                            </div>
                          )}
                        </div>

                        {/* Details Button - Below LG */}
                        <div className="col-span-3 lg:hidden flex items-center justify-center">
                          <button
                            onClick={() => handleViewDetails(user)}
                            className="px-3 py-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all duration-300 border border-emerald-200 flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3 flex-shrink-0" />
                            <span className="hidden xs:inline">Details</span>
                          </button>
                        </div>

                        {/* Actions */}
                        <div className="col-span-3 lg:col-span-2">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewDetails(user)}
                              className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all duration-300 hidden lg:block"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteUser(user._id)}
                              className="p-1.5 text-red-500 hover:text-white hover:bg-red-600 rounded-lg transition-all duration-300 border border-red-200 hover:border-red-600"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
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

        {/* Table Footer */}
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="text-xs text-gray-500">
              <span className="font-medium text-gray-700">{filteredUsers.length}</span> users displayed
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Approved/Verified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>Pending NGOs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersList;