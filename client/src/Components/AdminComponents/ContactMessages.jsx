import React, { useEffect, useState } from "react";

const AdminContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedContact, setSelectedContact] = useState(null);
  const [responseMessage, setResponseMessage] = useState("");
  const [sendingResponse, setSendingResponse] = useState(false);
  const [stats, setStats] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [contactToRespond, setContactToRespond] = useState(null);
  const [filters, setFilters] = useState({
    status: "",
    userType: "",
    search: "",
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1
  });

  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:3000/api";

  // Fetch contacts with filters
  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError("");
      
      const queryParams = new URLSearchParams();
      if (filters.status) queryParams.append("status", filters.status);
      if (filters.userType) queryParams.append("userType", filters.userType);
      if (filters.search) queryParams.append("search", filters.search);
      queryParams.append("page", filters.page);
      queryParams.append("limit", filters.limit);

      const res = await fetch(`${BASE_URL}/contact?${queryParams}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || `Error ${res.status}: Failed to fetch contacts`);
      }

      setContacts(data.data || []);
      setPagination({
        total: data.total || 0,
        page: data.page || 1,
        totalPages: data.totalPages || 1
      });
      setLoading(false);
    } catch (err) {
      console.error("Fetch contacts error:", err);
      setError(err.message || "Failed to fetch contacts");
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const res = await fetch(`${BASE_URL}/contact/stats`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      
      if (res.ok) {
        setStats(data.data);
      }
    } catch (error) {
      console.log("Error fetching stats:", error);
    }
  };

  // Open response modal
  const openResponseModal = (contact) => {
    setContactToRespond(contact);
    setResponseMessage("");
    setShowResponseModal(true);
  };

  // Close response modal
  const closeResponseModal = () => {
    setShowResponseModal(false);
    setContactToRespond(null);
    setResponseMessage("");
  };

  // Send response to user
  const sendResponse = async () => {
    if (!responseMessage.trim()) {
      alert("Response message is required");
      return;
    }

    if (!contactToRespond) return;

    setSendingResponse(true);
    try {
      const res = await fetch(`${BASE_URL}/contact/${contactToRespond._id}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: responseMessage }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || "Error sending response");
        setSendingResponse(false);
        return;
      }

      // Update contacts list
      setContacts((prev) =>
        prev.map((c) =>
          c._id === contactToRespond._id ? { ...c, status: "replied", responses: data.data.responses } : c
        )
      );

      // If this contact is selected, update it
      if (selectedContact && selectedContact._id === contactToRespond._id) {
        setSelectedContact(data.data);
      }

      alert("Response sent successfully!");
      fetchStats();
      closeResponseModal();
    } catch (error) {
      console.error("Send response error:", error);
      alert("Server error: " + error.message);
    } finally {
      setSendingResponse(false);
    }
  };

  // Fetch single contact details
  const fetchContactDetails = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/contact/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      
      if (res.ok) {
        setSelectedContact(data.data);
        setContacts((prev) =>
          prev.map((c) => (c._id === id ? { ...c, status: data.data.status } : c))
        );
      } else {
        alert(data.msg || "Error fetching contact details");
      }
    } catch (error) {
      console.error("Error fetching contact details:", error);
      alert("Error fetching contact details");
    }
  };

  // Update status
  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${BASE_URL}/contact/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || "Error updating status");
        return;
      }

      setContacts((prev) =>
        prev.map((c) =>
          c._id === id ? { ...c, status: data.data.status } : c
        )
      );

      if (selectedContact && selectedContact._id === id) {
        setSelectedContact(data.data);
      }

      fetchStats();
    } catch (error) {
      console.error("Update status error:", error);
      alert("Server error: " + error.message);
    }
  };

  // Mark as seen
  const markAsSeen = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/contact/${id}/seen`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || "Error marking as seen");
        return;
      }

      setContacts((prev) =>
        prev.map((c) =>
          c._id === id ? { ...c, status: "seen" } : c
        )
      );

      fetchStats();
    } catch (error) {
      console.error("Mark as seen error:", error);
      alert("Server error: " + error.message);
    }
  };

  // Delete contact
  const deleteContact = async (id) => {
    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/contact/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.msg || "Error deleting message");
        return;
      }

      setContacts((prev) => prev.filter((c) => c._id !== id));
      if (selectedContact && selectedContact._id === id) {
        setSelectedContact(null);
      }
      
      fetchStats();
      alert("Message deleted successfully");
    } catch (error) {
      console.error("Delete contact error:", error);
      alert("Server error: " + error.message);
    }
  };

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1
    }));
  };

  useEffect(() => {
    if (token) {
      const timer = setTimeout(() => {
        fetchContacts();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [filters.status, filters.userType, filters.search, filters.page]);

  useEffect(() => {
    if (token) {
      fetchContacts();
      fetchStats();
    } else {
      setError("No token found. Please login as admin.");
      setLoading(false);
    }
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (!token) {
    return <div className="text-center text-red-500 mt-10">Please login as admin to view contacts</div>;
  }

  if (loading && !contacts.length) return <div className="text-center mt-10">Loading...</div>;
  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">📨 Contact Messages</h1>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-100 p-4 rounded-lg">
            <div className="text-sm text-blue-600">Total</div>
            <div className="text-2xl font-bold">{stats.statusStats?.total || 0}</div>
          </div>
          <div className="bg-red-100 p-4 rounded-lg">
            <div className="text-sm text-red-600">New</div>
            <div className="text-2xl font-bold">{stats.statusStats?.new || 0}</div>
          </div>
          <div className="bg-yellow-100 p-4 rounded-lg">
            <div className="text-sm text-yellow-600">Seen</div>
            <div className="text-2xl font-bold">{stats.statusStats?.seen || 0}</div>
          </div>
          <div className="bg-green-100 p-4 rounded-lg">
            <div className="text-sm text-green-600">Replied</div>
            <div className="text-2xl font-bold">{stats.statusStats?.replied || 0}</div>
          </div>
          <div className="bg-gray-100 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Closed</div>
            <div className="text-2xl font-bold">{stats.statusStats?.closed || 0}</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-4 gap-4">
        <input
          type="text"
          name="search"
          placeholder="Search by name, email, or message..."
          value={filters.search}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        />
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        >
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="seen">Seen</option>
          <option value="replied">Replied</option>
          <option value="closed">Closed</option>
        </select>
        <select
          name="userType"
          value={filters.userType}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        >
          <option value="">All Types</option>
          <option value="restaurant">Restaurant</option>
          <option value="grocery">Grocery</option>
          <option value="individual">Individual</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
          <option value="other">Other</option>
        </select>
        <div className="text-right text-gray-600">
          Total: <b>{pagination.total}</b>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white shadow rounded-lg overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Message</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {contacts.map((c) => (
              <tr key={c._id} className="border-b hover:bg-gray-50">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3 capitalize">{c.userType}</td>
                <td className="p-3 max-w-xs truncate">{c.message}</td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      c.status === "replied"
                        ? "bg-green-100 text-green-700"
                        : c.status === "seen"
                        ? "bg-yellow-100 text-yellow-700"
                        : c.status === "closed"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-100 text-red-700"
                      }`}
                  >
                    {c.status || "new"}
                  </span>
                </td>
                <td className="p-3 space-x-2">
                  <button
                    onClick={() => openResponseModal(c)}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                  >
                    Respond
                  </button>
                  
                  {c.status === "new" && (
                    <button
                      onClick={() => markAsSeen(c._id)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                    >
                      Mark Seen
                    </button>
                  )}
                  
                  <button
                    onClick={() => deleteContact(c._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                  >
                    Delete
                  </button>

                  <button
                    onClick={() => fetchContactDetails(c._id)}
                    className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}

            {contacts.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center p-6 text-gray-500">
                  No messages found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 p-4">
            <button
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={filters.page === 1}
              className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
            >
              Previous
            </button>
            <span>
              Page {filters.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={filters.page === pagination.totalPages}
              className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Contact Details Modal */}
      {selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Message Details</h2>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-semibold">Name:</span> {selectedContact.name}
                  </div>
                  <div>
                    <span className="font-semibold">Email:</span> {selectedContact.email}
                  </div>
                  {selectedContact.phone && (
                    <div>
                      <span className="font-semibold">Phone:</span> {selectedContact.phone}
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">Type:</span> {selectedContact.userType}
                  </div>
                  {selectedContact.organization && (
                    <div>
                      <span className="font-semibold">Organization:</span> {selectedContact.organization}
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">Received:</span> {formatDate(selectedContact.createdAt)}
                  </div>
                  <div>
                    <span className="font-semibold">Status:</span>
                    <select
                      value={selectedContact.status}
                      onChange={(e) => {
                        updateStatus(selectedContact._id, e.target.value);
                        setSelectedContact({...selectedContact, status: e.target.value});
                      }}
                      className="ml-2 border p-1 rounded"
                    >
                      <option value="new">New</option>
                      <option value="seen">Seen</option>
                      <option value="replied">Replied</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <div className="font-semibold mb-2">Original Message:</div>
                  <div className="bg-gray-50 p-4 rounded">
                    {selectedContact.message}
                  </div>
                </div>

                {/* Response History */}
                {selectedContact.responses && selectedContact.responses.length > 0 && (
                  <div className="border-t pt-4">
                    <div className="font-semibold mb-2">Response History:</div>
                    <div className="space-y-3">
                      {selectedContact.responses.map((response, index) => (
                        <div key={index} className="bg-blue-50 p-3 rounded">
                          <div className="text-sm text-gray-600">
                            From: {response.adminName} - {formatDate(response.sentAt)}
                          </div>
                          <div className="mt-1">{response.message}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-4 flex justify-end">
                  <button
                    onClick={() => openResponseModal(selectedContact)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Send Response
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && contactToRespond && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Send Response to {contactToRespond.name}</h2>
                <button
                  onClick={closeResponseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-600 mb-1"><span className="font-semibold">Original Message:</span></p>
                <p className="text-gray-800">{contactToRespond.message}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Email: {contactToRespond.email} | Type: {contactToRespond.userType}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Response
                </label>
                <textarea
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  placeholder="Type your response here..."
                  className="w-full border p-3 rounded h-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  autoFocus
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeResponseModal}
                  className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={sendResponse}
                  disabled={sendingResponse || !responseMessage.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {sendingResponse ? "Sending..." : "Send Response"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContacts;