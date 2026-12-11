import React from 'react'
import Submit_donation from '../../Components/DonationComponents/Submit_donations'
import GetAllDonations from '../../Components/DonationComponents/GetAllDonations'
import PickupFoodTable from '../../Components/NgoComponents/PickupFoodTable'
import DonorAnalytics from '../../Components/DonationComponents/DonorAnalytics'
import Sidebar from '../../Components/Home/Sidebar'
import { Route, Routes } from 'react-router-dom'
import DonorNotifications from '../Notifications/DonorNotifications'
import { useNavigate } from 'react-router-dom'
import { FaHome, FaArrowLeft } from 'react-icons/fa'

const Donation = () => {
  const navigate = useNavigate()

  const handleBackToHome = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="flex">
        {/* Sidebar - Fixed on left with responsive width */}
        <div className="fixed top-0 left-0 h-screen z-30">
          <Sidebar />
        </div>
        
        {/* Main content area */}
        <div className="flex-1 min-h-screen transition-all duration-300 lg:ml-64 md:ml-20 ml-16 w-full">
          {/* Back to Home button header */}
          <header className="sticky top-0 z-20 bg-gradient-to-r from-emerald-50 to-green-50 border-b border-emerald-100">
            <div className="px-4 md:px-6 lg:px-8 py-4">
              <button
                onClick={handleBackToHome}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg hover:from-emerald-600 hover:to-green-600 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <FaArrowLeft className="mr-2" size={16} />
                Back to Home
              </button>
            </div>
          </header>
          
          {/* Main content with padding from header */}
          <main className="p-4 md:p-6 lg:p-8 pt-6">
            <Routes>
              <Route path="/" element={<DonorAnalytics />} />
              <Route path="/Submit_donation" element={<Submit_donation />} />
              <Route path="/GetAllDonations" element={<GetAllDonations />} />
              <Route path="/PickupFoodTable" element={<PickupFoodTable />} />
              <Route path="/notifications/donor" element={<DonorNotifications />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  )
}

export default Donation