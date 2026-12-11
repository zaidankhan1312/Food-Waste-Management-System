import express from "express";
import { protect } from "../Middleware/auth_middleware.js";
import { 
  getMyNotifications, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification,
  getUnreadCount
} from "../Controller/notification_controller.js";

const router = express.Router();

// Get logged-in user's notifications (with pagination)
router.get("/", protect, getMyNotifications);

// Get unread count only
router.get("/unread-count", protect, getUnreadCount);

// Mark a notification as read
router.patch("/:id/read", protect, markAsRead);

// Mark all notifications as read
router.patch("/read-all", protect, markAllAsRead);

// Delete a notification
router.delete("/:id", protect, deleteNotification);

export default router;