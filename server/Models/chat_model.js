import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Registration",
    required: true
  },
  senderRole: {
    type: String,
    enum: ["admin", "donor", "ngo"],
    required: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, { timestamps: true });

const chatSchema = new mongoose.Schema({
  // For Admin-NGO chat: adminId and ngoId
  // For Donor-NGO chat: donorId and ngoId
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Registration",
    required: true
  }],
  participantRoles: [{
    type: String,
    enum: ["admin", "donor", "ngo"],
    required: true
  }],
  messages: [messageSchema],
  lastMessage: {
    type: String,
    default: ""
  },
  lastMessageTime: {
    type: Date,
    default: Date.now
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: {}
  }
}, { timestamps: true });

// Index for faster queries
chatSchema.index({ participants: 1 });
chatSchema.index({ lastMessageTime: -1 });

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;