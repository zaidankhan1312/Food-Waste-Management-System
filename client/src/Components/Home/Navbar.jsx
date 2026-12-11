import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiHome,
  FiLogIn,
  FiLogOut,
  FiUserPlus,
  FiHeart,
  FiTruck,
  FiUsers,
  FiBell,
  FiUser
} from "react-icons/fi";
import { useAuth } from "../../context/ContextApi";

const Navbar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user?.role;

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotificationCount();
      const interval = setInterval(fetchNotificationCount, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchNotificationCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3000/api/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const data = await response.json();
        const unreadCount =
          data.notifications?.filter((n) => !n.read).length || 0;
        setNotificationCount(unreadCount);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Get notification route based on role
  const getNotificationRoute = () => {
    if (role === "donor") {
      return "/notifications/donor";
    } else if (role === "ngo") {
      return "/notifications/ngo";
    } else if (role === "admin") {
      return "/admin/notifications";
    }
    return "/notifications";
  };

  // Handle notification click
  const handleNotificationClick = (e) => {
    e.preventDefault();
    const route = getNotificationRoute();
    navigate(route);
  };

  // 🔑 MENU LOGIC
  const menuItems = (() => {
    // 🔓 NOT LOGGED IN → SHOW EVERYTHING
    if (!isAuthenticated) {
      return [
        { name: "Home", path: "/", icon: <FiHome /> },
        { name: "Donate Food", path: "/donar-dashboard", icon: <FiHeart /> },
        { name: "Donor", path: "/donor-dashboard", icon: <FiUsers /> },
        { name: "NGO", path: "/ngo-dashboard", icon: <FiUsers /> },
        { name: "Available", path: "/AvailableDonations", icon: <FiTruck /> },
        { name: "Pickup", path: "/PickupRequests", icon: <FiTruck /> },
        { name: "Admin", path: "/admin/users", icon: <FiUser /> }
      ];
    }

    // 🔐 DONOR
    if (role === "donor") {
      return [
        { name: "Home", path: "/", icon: <FiHome /> },
        { name: "Donor", path: "/donar-dashboard", icon: <FiUsers /> },
        { name: "Donate Food", path: "/donar-dashboard/Submit_donation", icon: <FiHeart /> },
        { name: "My Profile", path: "/profile", icon: <FiUser /> }
      ];
    }

    // 🔐 NGO
    if (role === "ngo") {
      return [
        { name: "Home", path: "/", icon: <FiHome /> },
        { name: "NGO", path: "/ngo-dashboard", icon: <FiUsers /> },
        { name: "Available", path: "/AvailableDonations", icon: <FiTruck /> },
        { name: "Pickup", path: "/PickupRequests", icon: <FiTruck /> },
        { name: "My Profile", path: "/profile", icon: <FiUser /> }
      ];
    }

    // 🔐 ADMIN
    if (role === "admin") {
      return [
        { name: "Admin", path: "/admin/users", icon: <FiUser /> }
      ];
    }

    return [];
  })();

  return (
    <>
      {/* ===================== TOP NAVBAR ===================== */}
      <nav className="fixed top-0 left-0 w-full z-50 backdrop-blur-xl bg-[#0b1f2a]/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-bold tracking-wide text-white">
            FoodSave<span className="text-emerald-400">.</span>
          </h1>

          {/* Desktop Menu */}
          <ul className="hidden md:flex items-center gap-8 text-sm font-medium">
            {menuItems.map((item) => (
              <li key={item.name} className="relative group">
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 transition-all duration-300
                     ${isActive ? "text-emerald-400" : "text-white/80 hover:text-emerald-400"}`
                  }
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">
                    {item.icon}
                  </span>
                  {item.name}
                </NavLink>
                <span className="absolute left-0 -bottom-1 h-[2px] w-0 bg-emerald-400 transition-all duration-300 group-hover:w-full"></span>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-6">

            {isAuthenticated && (
              <button 
                onClick={handleNotificationClick}
                className="relative p-2 rounded-full hover:bg-white/10 transition"
              >
                <FiBell className="text-xl text-white hover:text-emerald-400 transition" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </span>
                )}
              </button>
            )}

            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className="flex items-center gap-2 px-4 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition">
                  <FiLogIn /> Login
                </NavLink>

                <NavLink to="/registration" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-black font-medium hover:bg-emerald-400 shadow-lg shadow-emerald-500/30 transition">
                  <FiUserPlus /> Register
                </NavLink>
              </>
            ) : (
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition">
                <FiLogOut /> Logout
              </button>
            )}
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-3">
            {isAuthenticated && (
              <button onClick={handleNotificationClick}>
                <FiBell className="text-xl text-white" />
              </button>
            )}
            <button onClick={() => setSidebarOpen(true)}>
              <FiMenu className="text-2xl text-white" />
            </button>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setSidebarOpen(false)} />}

      <div className={`fixed top-0 left-0 h-full w-72 bg-[#0b1f2a] z-50 transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-6 flex justify-between items-center border-b border-white/10">
          <h2 className="text-xl font-bold text-white">
            FoodSave<span className="text-emerald-400">.</span>
          </h2>
          <button onClick={() => setSidebarOpen(false)}>
            <FiX className="text-2xl text-white" />
          </button>
        </div>

        <div className="p-6 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition
                ${isActive ? "bg-emerald-500/10 text-emerald-400" : "text-white/80 hover:bg-white/10 hover:text-emerald-400"}`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}

          {isAuthenticated && (
            <button
              onClick={() => {
                handleLogout();
                setSidebarOpen(false);
              }}
              className="flex items-center gap-3 p-3 text-red-400 hover:bg-red-500/10 rounded-lg w-full"
            >
              <FiLogOut /> Logout
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;