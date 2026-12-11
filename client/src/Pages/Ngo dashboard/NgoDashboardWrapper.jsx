import React from 'react'
import { Route, Routes } from 'react-router-dom'
import NgoSidebar from '../../Components/Home/NgoSidebar'
import NgoNavbar from '../../Components/NgoComponents/NgoNavbar'
import NGOAnalyticsDashboard from '../../Components/NgoComponents/NGOAnalyticsDashboard'
import PickupRequests from '../pickup/PickupRequests'
import NgoPickup from '../../Components/NgoComponents/NgoPickup'
import NgoAcceptedDonations from '../../Components/NgoComponents/NgoAcceptedDonations'
import AcceptedPickup from '../../Components/NgoComponents/AcceptedPickup'

const NgoDashboardWrapper = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content Area */}
      <div className="flex">
        {/* Sidebar - Fixed on left */}
        <div className="fixed top-0 left-0 h-screen z-30">
          <NgoSidebar />
        </div>
        
        {/* Right Content Area - This will contain navbar and main content */}
        <div className="flex-1 min-h-screen transition-all duration-300 lg:ml-64 md:ml-20 ml-16">
          {/* Top Navbar - Now inside the right content area */}
          <NgoNavbar />
          
          {/* Main Content - Below the navbar */}
          <main className="p-4 md:p-6 lg:p-8">
            <Routes>
              <Route path="/" element={<NGOAnalyticsDashboard />} />
              <Route path="/PickupRequests" element={<PickupRequests />} />
              <Route path="/NgoPickup" element={<NgoPickup />} />
              <Route path="/NgoAcceptedDonations" element={<NgoAcceptedDonations />} />
              <Route path="/AcceptedPickup" element={<AcceptedPickup />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  )
}

export default NgoDashboardWrapper