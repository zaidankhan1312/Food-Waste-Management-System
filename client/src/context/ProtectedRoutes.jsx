import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, routeType }) => {
  // 1️⃣ Get user from localStorage
  const storedUser = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  // ❌ Not logged in
  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(storedUser);
  const role = user.role;

  // 2️⃣ ROLE BASED ACCESS RULES

  // ❌ Donor cannot access NGO dashboard
  if (role === "donor" && routeType === "ngo-dashboard") {
    console.log("❌ Donor blocked from NGO dashboard");
    return <Navigate to="/" replace />;
  }

  // ❌ NGO cannot access donation page
  if (role === "ngo" && routeType === "donar-dashboard") {
    console.log("❌ NGO blocked from Donation");
    return <Navigate to="/" replace />;
  }

  // ✅ Notification routes - accessible based on role
  if (routeType === "donor-notifications" && role !== "donor") {
    console.log("❌ Non-donor blocked from donor notifications");
    return <Navigate to="/" replace />;
  }

  if (routeType === "ngo-notifications" && role !== "ngo") {
    console.log("❌ Non-NGO blocked from NGO notifications");
    return <Navigate to="/" replace />;
  }

  // ✅ For notifications redirect route, allow all authenticated users
  if (routeType === "notifications-redirect") {
    return children;
  }

  // ✅ For other routes, allow access based on role checks above
  return children;
};

export default ProtectedRoute;