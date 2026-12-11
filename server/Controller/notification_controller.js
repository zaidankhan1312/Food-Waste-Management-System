import Notification from "../Models/notification_model.js";
import Registration from "../Models/user_model.js";

// Helper function to create notification
export const createNotification = async (userId, title, message, type = "info", category = "system", metadata = {}, actionUrl = null, priority = "low") => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      category,
      metadata,
      actionUrl,
      priority
    });
    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    return null;
  }
};

// Get all notifications for logged-in user with pagination
export const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, page = 1, unreadOnly = false } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId };
    if (unreadOnly === 'true') query.read = false;
    
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ priority: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Notification.countDocuments(query),
      Notification.countDocuments({ userId, read: false })
    ]);
    
    res.status(200).json({ 
      success: true,
      notifications, 
      total, 
      unreadCount,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

// Get unread count only (for badge)
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;
    const unreadCount = await Notification.countDocuments({ userId, read: false });
    res.status(200).json({ success: true, unreadCount });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findById(id);
    if (!notification) return res.status(404).json({ msg: "Notification not found" });
    if (notification.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    notification.read = true;
    notification.readAt = new Date();
    await notification.save();
    res.status(200).json({ msg: "Notification marked as read", notification });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    await Notification.updateMany(
      { userId, read: false },
      { read: true, readAt: new Date() }
    );
    res.status(200).json({ success: true, msg: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

// Delete notification
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!notification) return res.status(404).json({ msg: "Notification not found" });
    res.status(200).json({ success: true, msg: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

// Auto-create notifications for events (to be called from other controllers)
export const notifyNewUserRegistration = async (user) => {
  try {
    // Notify admin about new user registration
    const admins = await Registration.find({ role: "admin" });
    for (const admin of admins) {
      await createNotification(
        admin._id,
        "New User Registered",
        `${user.username} (${user.role}) has joined the platform.`,
        "info",
        "user_registration",
        { userId: user._id, username: user.username, role: user.role },
        `/admin/users`,
        "medium"
      );
    }
  } catch (error) {
    console.error("Notify new user error:", error);
  }
};

export const notifyNGOApproval = async (ngo, status) => {
  try {
    await createNotification(
      ngo._id,
      status === "approved" ? "NGO Approved! 🎉" : "NGO Application Update",
      status === "approved" 
        ? `Your NGO "${ngo.organizationName}" has been approved. You can now start accepting donations.`
        : `Your NGO application status has been updated to ${status}.`,
      status === "approved" ? "success" : "warning",
      "ngo_approval",
      { ngoId: ngo._id, status },
      `/ngo-dashboard`,
      "high"
    );
  } catch (error) {
    console.error("Notify NGO approval error:", error);
  }
};

export const notifyNewDonation = async (donation) => {
  try {
    // Notify all NGOs about new donation
    const ngos = await Registration.find({ role: "ngo", status: "approved" });
    for (const ngo of ngos) {
      await createNotification(
        ngo._id,
        "New Donation Available! 🍽️",
        `${donation.foodName} (${donation.quantity} ${donation.unit}) is available for pickup in ${donation.location}.`,
        "request",
        "donation",
        { donationId: donation._id, foodName: donation.foodName, quantity: donation.quantity, location: donation.location },
        `/AvailableDonations`,
        "high"
      );
    }
  } catch (error) {
    console.error("Notify new donation error:", error);
  }
};

export const notifyPickupRequest = async (pickupRequest, donation, ngo) => {
  try {
    // Notify donor about pickup request
    await createNotification(
      donation.donorId,
      "Pickup Request Received 📦",
      `${ngo.organizationName} has requested to pick up "${donation.foodName}". Please review the request.`,
      "request",
      "pickup_request",
      { pickupId: pickupRequest._id, donationId: donation._id, ngoId: ngo._id, ngoName: ngo.organizationName },
      `/donar-dashboard/PickupFoodTable`,
      "high"
    );
  } catch (error) {
    console.error("Notify pickup request error:", error);
  }
};

export const notifyPickupStatus = async (pickupRequest, donation, ngo, status) => {
  try {
    // Notify NGO about pickup status
    await createNotification(
      ngo._id,
      status === "approved" ? "Pickup Request Approved ✅" : "Pickup Request Update",
      status === "approved"
        ? `Your pickup request for "${donation.foodName}" has been approved. You can now schedule the pickup.`
        : `Your pickup request for "${donation.foodName}" has been ${status}.`,
      status === "approved" ? "success" : "warning",
      "pickup_request",
      { pickupId: pickupRequest._id, donationId: donation._id, status },
      `/ngo-dashboard/NgoPickup`,
      "medium"
    );
  } catch (error) {
    console.error("Notify pickup status error:", error);
  }
};