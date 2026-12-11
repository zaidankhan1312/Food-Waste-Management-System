import jwt from "jsonwebtoken";
import registrations from "../Models/user_model.js";

// ✅ Middleware to verify JWT (protect routes)
export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ msg: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    req.user = await registrations.findById(decoded.UserID).select("-password");

    if (!req.user) {
      return res.status(404).json({ msg: "User not found" });
    }

    next();
  } catch (error) {
    return res.status(401).json({ msg: "Token invalid", error: error.message });
  }
};

// ✅ Middleware to authorize roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        msg: `Access denied. Role '${req.user.role}' not allowed.`,
      });
    }
    next();
  };
};
