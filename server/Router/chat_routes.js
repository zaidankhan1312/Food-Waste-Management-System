import express from "express";
import { protect, authorize } from "../Middleware/auth_middleware.js";
import {
  getOrCreateChat,
  getUserChats,
  getChatMessages,
  sendMessage,
  getNGOsForChat,
  getNGOsForDonor,
  getAdminForNGO,
  getDonorsForNGO
} from "../Controller/chat_controller.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// ========== IMPORTANT: Specific routes MUST come before parameter routes ==========

// Get all NGOs for admin (Matches frontend call: /api/chat/ngos)
router.get("/ngos", authorize("admin"), getNGOsForChat);

// Get all NGOs for donor (Matches frontend call: /api/chat/donor/ngos)
router.get("/donor/ngos", authorize("donor"), getNGOsForDonor);

// Get admin for NGO (Matches frontend call: /api/chat/ngo/admin)
router.get("/ngo/admin", authorize("ngo"), getAdminForNGO);

// Get all donors for NGO (Matches frontend call: /api/chat/ngo/donors)
router.get("/ngo/donors", authorize("ngo"), getDonorsForNGO);

// Get all chats for current user
router.get("/chats", getUserChats);

// Get or create chat with another user
router.post("/chats/user/:otherUserId", getOrCreateChat);

// Get messages for a specific chat
router.get("/chats/:chatId/messages", getChatMessages);

// Send message in a chat
router.post("/chats/:chatId/messages", sendMessage);

export default router;