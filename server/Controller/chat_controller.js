import Chat from "../Models/chat_model.js";
import Registration from "../Models/user_model.js";

// Get or create a chat between two users
export const getOrCreateChat = async (req, res) => {
  try {
    const userId = req.user._id;
    const { otherUserId } = req.params;
    const userRole = req.user.role;

    // Validate other user exists
    const otherUser = await Registration.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({ success: false, msg: "User not found" });
    }

    // Validate chat permissions based on roles
    if (userRole === "admin" && otherUser.role !== "ngo") {
      return res.status(403).json({ success: false, msg: "Admin can only chat with NGOs" });
    }
    
    if (userRole === "donor" && otherUser.role !== "ngo") {
      return res.status(403).json({ success: false, msg: "Donors can only chat with NGOs" });
    }
    
    if (userRole === "ngo" && (otherUser.role !== "admin" && otherUser.role !== "donor")) {
      return res.status(403).json({ success: false, msg: "NGOs can only chat with Admin or Donors" });
    }

    let participants = [userId, otherUserId];
    participants.sort();

    // Check if chat already exists
    let chat = await Chat.findOne({
      participants: { $all: participants, $size: 2 }
    }).populate("participants", "username email role organizationName status");

    if (!chat) {
      chat = await Chat.create({
        participants,
        messages: [],
        unreadCount: new Map()
      });
      chat = await chat.populate("participants", "username email role organizationName status");
    }

    res.status(200).json({ success: true, chat });
  } catch (error) {
    console.error("Get or create chat error:", error);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get all chats for current user with role-based filtering
export const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let chats = await Chat.find({
      participants: userId
    }).populate("participants", "username email role organizationName status");

    const formattedChats = chats.map(chat => {
      const otherParticipant = chat.participants.find(p => p._id.toString() !== userId.toString());
      const unreadCount = chat.unreadCount.get(userId.toString()) || 0;
      
      return {
        _id: chat._id,
        otherUser: {
          _id: otherParticipant._id,
          username: otherParticipant.username,
          email: otherParticipant.email,
          role: otherParticipant.role,
          organizationName: otherParticipant.organizationName,
          status: otherParticipant.status
        },
        lastMessage: chat.lastMessage,
        lastMessageTime: chat.lastMessageTime,
        unreadCount,
        updatedAt: chat.updatedAt
      };
    });

    formattedChats.sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));
    res.status(200).json({ success: true, chats: formattedChats });
  } catch (error) {
    console.error("Get user chats error:", error);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get messages for a specific chat
export const getChatMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId)
      .populate("messages.senderId", "username email role");

    if (!chat) {
      return res.status(404).json({ success: false, msg: "Chat not found" });
    }

    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ success: false, msg: "Not authorized" });
    }

    let updated = false;
    chat.messages.forEach(msg => {
      if (msg.senderId._id.toString() !== userId.toString() && !msg.read) {
        msg.read = true;
        msg.readAt = new Date();
        updated = true;
      }
    });
    
    if (updated) {
      chat.unreadCount.set(userId.toString(), 0);
      await chat.save();
    }

    res.status(200).json({ success: true, messages: chat.messages });
  } catch (error) {
    console.error("Get chat messages error:", error);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const { chatId } = req.params;
    const { message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ success: false, msg: "Message cannot be empty" });
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({ success: false, msg: "Chat not found" });
    }

    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ success: false, msg: "Not authorized" });
    }

    const newMessage = {
      senderId: userId,
      senderRole: userRole,
      message: message.trim(),
      read: false,
      createdAt: new Date()
    };

    chat.messages.push(newMessage);
    chat.lastMessage = message.trim();
    chat.lastMessageTime = new Date();

    const otherParticipantId = chat.participants.find(id => id.toString() !== userId.toString());
    const currentUnread = chat.unreadCount.get(otherParticipantId.toString()) || 0;
    chat.unreadCount.set(otherParticipantId.toString(), currentUnread + 1);

    await chat.save();

    const populatedChat = await Chat.findById(chatId).populate("messages.senderId", "username email role");
    const sentMessage = populatedChat.messages[populatedChat.messages.length - 1];

    res.status(201).json({ success: true, message: sentMessage });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get all NGOs for admin
export const getNGOsForChat = async (req, res) => {
  try {
    const ngos = await Registration.find({ 
      role: "ngo",
      status: "approved"
    }).select("_id username email organizationName contactInfo status");
    res.status(200).json({ success: true, ngos });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get all NGOs for donor
export const getNGOsForDonor = async (req, res) => {
  try {
    const ngos = await Registration.find({ 
      role: "ngo",
      status: "approved"
    }).select("_id username email organizationName contactInfo status");
    res.status(200).json({ success: true, ngos });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get admin for NGO
export const getAdminForNGO = async (req, res) => {
  try {
    const admin = await Registration.findOne({ 
      role: "admin"
    }).select("_id username email");
    res.status(200).json({ success: true, admin });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

// Get all donors for NGO
export const getDonorsForNGO = async (req, res) => {
  try {
    const donors = await Registration.find({ 
      role: "donor",
      status: "approved"
    }).select("_id username email contactInfo");
    res.status(200).json({ success: true, donors });
  } catch (error) {
    res.status(500).json({ success: false, msg: "Server error" });
  }
};