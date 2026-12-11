import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { FaHome, FaArrowLeft } from "react-icons/fa";
import UsersList from "../../Components/AdminComponents/UsersList";
import AdminSidebar from "../../Components/AdminComponents/AdminSidebar";
import NgoList from "../../Components/AdminComponents/NgoList";
import ContactMessages from "../../Components/AdminComponents/ContactMessages";
import AdminDashboardHome from "../../Components/AdminComponents/AdminDashboardHome";
import AdminAnalytics from "../../Components/AdminComponents/TimeAnalyticsChart";
import RecentActivity from "../../Components/AdminComponents/RecentActivity";
import AdminNotificationsPage from "../../Components/AdminComponents/AdminNotificationsPage";


const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleBackToHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="flex">
        {/* Sidebar - Fixed on left with responsive width */}
        <div className="fixed top-0 left-0 h-screen z-30">
          <AdminSidebar />
        </div>
        
        {/* Main content area */}
        <div className="flex-1 min-h-screen transition-all duration-300 lg:ml-64 md:ml-20 ml-16 w-full">
          {/* Back to Home button header */}
          <header className="sticky top-0 z-20 bg-gradient-to-r from-emerald-50 to-green-50 border-b border-emerald-100 shadow-sm">
            <div className="px-4 md:px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={handleBackToHome}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg hover:from-emerald-600 hover:to-green-600 transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                >
                  <FaArrowLeft className="mr-2" size={16} />
                  Back to Home
                </button>
                
                {/* Page Title - Only show on medium and larger screens */}
                <div className="hidden md:block">
                  <h1 className="text-lg font-semibold text-gray-800">
                    Admin Dashboard
                  </h1>
                </div>
              </div>
            </div>
          </header>
          
          {/* Main content with padding from header */}
          <main className="p-4 md:p-6 lg:p-8 pt-6">
            <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<AdminDashboardHome />} />
                <Route path="/users" element={<UsersList />} />
                <Route path="/ngos" element={<NgoList />} />
                <Route path="/contact-messages" element={<ContactMessages />} />
                <Route path="/analytics" element={<AdminAnalytics />} />
                <Route path="/recent-activities" element={<RecentActivity />} />
                <Route path="/notifications" element={<AdminNotificationsPage />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;