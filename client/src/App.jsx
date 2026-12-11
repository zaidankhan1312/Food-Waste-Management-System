import { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Registration from "./Pages/Registration";
import ProtectedRoute from "./context/ProtectedRoutes";
import Donation from "./Pages/DonorDashboard/Donation";
import AvailableDonations from "./Pages/DonorDashboard/AvailableDonations";
import PickupRequests from "./Pages/pickup/PickupRequests";
import Ngo from "./Pages/Ngo";
import DonorNotifications from "./Pages/Notifications/DonorNotifications";
import NgoNotifications from "./Pages/Notifications/NgoNotifications";
import DonorDashboard from "./Components/NgoComponents/PickupFoodTable";
import ProfilePage from "./Pages/ProfilePage";
import { AuthProvider } from "./context/ContextApi";
import { ProfileProvider } from "./context/ProfileContext";
import AdminDashboard from "./Pages/AdminDashboard/AdminDashboard";
import { ChatProvider } from "./context/ChatContext";
import ChatPage from "./Components/Chat/ChatPage";

function App() {
  const [isAuth, setIsAuth] = useState(false);

  // 🔁 CHECK TOKEN ON APP LOAD
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuth(!!token);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ProfileProvider>
          <ChatProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={isAuth ? <Navigate to="/" replace /> : <Login setIsAuth={setIsAuth} />} />
              <Route path="/registration" element={isAuth ? <Navigate to="/" replace /> : <Registration />} />
              <Route path="/AvailableDonations" element={<AvailableDonations />} />
              <Route path="/PickupRequests" element={<PickupRequests />} />
              
              {/* Protected routes */}
              <Route path="/donar-dashboard/*" element={<ProtectedRoute routeType="donar-dashboard"><Donation/></ProtectedRoute>} />
              <Route path="/ngo-dashboard/*" element={<ProtectedRoute routeType="ngo-dashboard"><Ngo /></ProtectedRoute>} />
          
              {/* Separate notification routes for donor and NGO */}
              <Route path="/notifications/donor" element={
                <ProtectedRoute routeType="donor-notifications">
                  <DonorNotifications />
                </ProtectedRoute>
              } />
              
              <Route path="/notifications/ngo" element={
                <ProtectedRoute routeType="ngo-notifications">
                  <NgoNotifications />
                </ProtectedRoute>
              } />
              
              {/* Redirect route from /notifications to appropriate notifications page */}
              <Route path="/notifications" element={
                <ProtectedRoute routeType="notifications-redirect">
                  <NotificationRedirect />
                </ProtectedRoute>
              } />
              
              {/* Profile route - protected */}
              <Route path="/profile" element={
                <ProtectedRoute routeType="profile">
                  <ProfilePage />
                </ProtectedRoute>
              } />

              {/* Admin route - protected */}
              <Route path="/admin/*" element={
                <ProtectedRoute routeType="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              {/* Chat routes - protected */}
              <Route path="/donar-dashboard/chat" element={
                <ProtectedRoute routeType="donar-dashboard">
                  <ChatPage />
                </ProtectedRoute>
              } />
              
              <Route path="/ngo-dashboard/chat" element={
                <ProtectedRoute routeType="ngo-dashboard">
                  <ChatPage />
                </ProtectedRoute>
              } />
              
              <Route path="/admin/chat" element={
                <ProtectedRoute routeType="admin">
                  <ChatPage />
                </ProtectedRoute>
              } />

              {/* Profile route - protected */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ChatProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Component to handle redirect from /notifications to appropriate role-based notifications
function NotificationRedirect() {
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user.role === "donor") {
      window.location.href = "/notifications/donor";
    } else if (user.role === "ngo") {
      window.location.href = "/notifications/ngo";
    } else {
      window.location.href = "/";
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-blue-700 font-medium">Redirecting to your notifications...</p>
      </div>
    </div>
  );
}

export default App;