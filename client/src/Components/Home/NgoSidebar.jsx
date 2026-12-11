import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaBell,
  FaUser,
  FaCog,
  FaHistory,
  FaChartBar,
  FaSignOutAlt,
  FaTruck,
  FaCheckCircle,
  FaUtensils,
  FaUsers,
  FaClipboardCheck,
  FaLeaf,
  FaHeart,
  FaBoxOpen,
  FaRecycle,
  FaComments
} from 'react-icons/fa';

const NgoSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Auto-collapse on medium screens and below
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) { // lg breakpoint
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    {
      name: 'Dashboard',
      icon: <FaHome size={20} />,
      path: '/ngo-dashboard',
      active: true
    },
    {
      name: 'Chats',
      icon: <FaComments size={20} />,
      path: '/ngo-dashboard/chat'
    },
    {
      name: 'Pickup Requests',
      icon: <FaBell size={20} />,
      path: '/ngo-dashboard/PickupRequests',
    },
    {
      name: 'Scheduled Pickups',
      icon: <FaTruck size={20} />,
      path: '/ngo-dashboard/NgoPickup'
    },
    {
      name: 'Accepted Donations',
      icon: <FaCheckCircle size={20} />,
      path: '/ngo-dashboard/NgoAcceptedDonations'
    },
    {
      name: 'Inventory',
      icon: <FaBoxOpen size={20} />,
      path: '/ngo-dashboard/AcceptedPickup'
    },
    
    {
      name: 'Settings',
      icon: <FaCog size={20} />,
      path: '/profile'
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className={`h-screen bg-gradient-to-b from-emerald-50 to-green-50 border-r border-emerald-100 transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-64'
    }`}>
      <div className="p-4 h-full overflow-y-auto">
        {/* Organization Section - Only shows when expanded */}
        {!isCollapsed ? (
          <div className="mb-6 p-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <FaLeaf className="text-emerald-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{user?.organizationName || user?.username || 'NGO'}</h3>
                <p className="text-emerald-100 text-xs mt-1">Food Rescue</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-emerald-400/30">
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-100">Status:</span>
                <span className="text-xs bg-emerald-700 text-white px-2 py-1 rounded-full">Active</span>
              </div>
            </div>
          </div>
        ) : (
          // Collapsed Logo/Icon
          <div className="mb-6  flex justify-center">
            <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center">
              <FaLeaf className="text-white" size={20} />
            </div>
          </div>
        )}
        
        {/* Navigation Menu */}
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/ngo-dashboard'}
              className={({ isActive }) => 
                `flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-4'} py-3 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg'
                    : 'text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900 hover:shadow-md'
                }`
              }
              title={isCollapsed ? item.name : ''}
            >
              <span className={`${isCollapsed ? '' : 'mr-3'}`}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <div className="flex items-center justify-between w-full">
                  <span className="text-sm font-medium">{item.name}</span>
                  {item.badge && (
                    <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </nav>
        
        {/* Stats Section - Only shows when expanded */}
        {!isCollapsed && (
          <div className="mt-8 p-4 bg-white/80 rounded-xl border border-emerald-200 shadow-sm">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-700">Today's Impact</span>
                <FaHeart className="text-emerald-500 w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-600">Food Saved</span>
                <span className="text-xs font-bold text-emerald-800">125 kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-600">People Fed</span>
                <span className="text-xs font-bold text-emerald-800">850+</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Collapsed Stats - Shows when collapsed */}
        {isCollapsed && (
          <div className="mt-8 space-y-3">
            <div className="flex justify-center">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">12</span>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">5</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-4'} py-3 mt-8 rounded-lg text-emerald-700 hover:bg-red-50 hover:text-red-700 transition-all duration-200 w-full group border border-emerald-200 hover:border-red-200`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <FaSignOutAlt size={20} />
          {!isCollapsed && <span className="ml-3 text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default NgoSidebar;