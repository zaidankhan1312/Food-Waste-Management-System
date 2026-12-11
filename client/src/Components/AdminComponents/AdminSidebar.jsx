import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaHandHoldingHeart, 
  FaEnvelope, 
  FaSignOutAlt, 
  FaHome, 
  FaChartLine,
  FaHistory,
  FaBell,
  FaComment,
  FaLeaf,
  FaHeart
} from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";



const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNGOs: 0
  });
  const [loading, setLoading] = useState(true);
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

  // Fetch real stats from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        
        const response = await axios.get("http://localhost:3000/api/admin/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          setStats({
            totalUsers: response.data.data.summary.totalUsers || 0,
            totalNGOs: response.data.data.summary.totalNGOs || 0
          });
        }
      } catch (error) {
        console.error("Failed to fetch sidebar stats:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleGoHome = () => {
    navigate("/");
  };

  const navItems = [
    {
      path: "/admin",
      icon: <FaTachometerAlt size={20} />,
      label: "Dashboard",
      exact: true,
      badge: null,
    },
    {
      path: "/admin/chat",
      icon: <FaComment size={20} />,
      label: "Chat",
      badge: null,
    },
    {
      path: "/admin/users",
      icon: <FaUsers size={20} />,
      label: "Users",
      badge: null,
    },
    {
      path: "/admin/ngos",
      icon: <FaHandHoldingHeart size={20} />,
      label: "NGOs",
      
    },
    {
      path: "/admin/analytics",
      icon: <FaChartLine size={20} />,
      label: "Analytics",
      badge: null,
    },
    {
     path: "/admin/notifications",
     icon: <FaBell size={20} />,
     label: "Notifications",
     
    }
  ];

  // Get badge count from localStorage or API (mock data for now)
  const getBadgeCount = (badgeType) => {
    switch(badgeType) {
      case 'pending':
        return 5;
      case 'unread':
        return 3;
      case 'new':
        return 8;
      default:
        return null;
    }
  };

  return (
    <div className={`h-screen bg-gradient-to-b from-emerald-50 to-green-50 border-r border-emerald-100 transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-64'
    }`}>
      <div className="p-4 h-full overflow-y-auto">
        {/* Admin Profile Section */}
        {!isCollapsed ? (
          <div className="mb-6 p-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <FaLeaf className="text-emerald-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{user?.username || 'Admin'}</h3>
                <p className="text-emerald-100 text-xs mt-1">Super Administrator</p>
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
          <div className="mb-6 flex justify-center">
            <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center">
              <FaLeaf className="text-white" size={20} />
            </div>
          </div>
        )}
        
        {/* Navigation Menu */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const badgeCount = getBadgeCount(item.badge);
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-4'} py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg'
                      : 'text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900 hover:shadow-md'
                  }`
                }
                title={isCollapsed ? item.label : ''}
              >
                <span className={`${isCollapsed ? '' : 'mr-3'}`}>
                  {item.icon}
                </span>
                {!isCollapsed && (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-medium">{item.label}</span>
                    {badgeCount && (
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        item.badge === 'pending' 
                          ? 'bg-yellow-400 text-yellow-900' 
                          : item.badge === 'unread'
                          ? 'bg-red-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}>
                        {badgeCount}
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
        
        {/* Stats Section with Real Data */}
        {!isCollapsed && (
          <div className="mt-8 p-4 bg-white/80 rounded-xl border border-emerald-200 shadow-sm">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-700">Platform Stats</span>
                <FaHeart className="text-emerald-500 w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-600">Total Users</span>
                <span className="text-sm font-bold text-emerald-800">
                  {loading ? <span className="animate-pulse">...</span> : stats.totalUsers}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-emerald-100">
                <span className="text-xs text-emerald-600">Total NGOs</span>
                <span className="text-sm font-bold text-emerald-800">
                  {loading ? <span className="animate-pulse">...</span> : stats.totalNGOs}
                </span>
              </div>
            </div>
          </div>
        )}
        
        {/* Collapsed Stats */}
        {isCollapsed && (
          <div className="mt-8 space-y-3">
            <div className="flex justify-center">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{loading ? '?' : stats.totalNGOs}</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`flex items-center ${isCollapsed ? ' justify-center px-2' : 'px-4'} py-3 mt-20 rounded-lg text-emerald-700 hover:bg-red-50 hover:text-red-700 transition-all duration-200 w-full group border border-emerald-200 hover:border-red-200`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <FaSignOutAlt size={20} />
          {!isCollapsed && <span className="ml-3 text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;