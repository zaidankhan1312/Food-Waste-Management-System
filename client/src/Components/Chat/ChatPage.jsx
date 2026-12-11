import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaPaperPlane, FaUser, FaBuilding, FaSearch, FaComments, FaPlus, FaArrowLeft, FaCircle, FaUsers, FaShieldAlt, FaCheckCircle, FaClock, FaImage, FaSmile, FaPaperclip } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const ChatPage = () => {
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableUsers, setAvailableUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('chats');
  const [onlineStatus, setOnlineStatus] = useState({});
  
  const messagesEndRef = useRef(null);
  const pollingInterval = useRef(null);
  
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const API_URL = "http://localhost:3000/api/chat";

  // Fetch all chats
  const fetchChats = async () => {
    try {
      const response = await axios.get(`${API_URL}/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setChats(response.data.chats);
      }
    } catch (error) {
      console.error("Fetch chats error:", error);
    }
  };

  // Fetch messages for a chat
  const fetchMessages = async (chatId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/chats/${chatId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Fetch messages error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Send a message
  const sendMessage = async (chatId, message) => {
    if (!message.trim()) return;
    
    try {
      const response = await axios.post(`${API_URL}/chats/${chatId}/messages`, 
        { message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
        setMessageInput('');
        fetchChats();
      }
    } catch (error) {
      console.error("Send message error:", error);
    }
  };

  // Get or create chat
  const getOrCreateChat = async (otherUserId) => {
    try {
      const response = await axios.post(`${API_URL}/chats/user/${otherUserId}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        await fetchChats();
        setCurrentChat(response.data.chat);
        await fetchMessages(response.data.chat._id);
        setShowNewChatModal(false);
        setSearchTerm('');
        setActiveTab('chats');
      }
    } catch (error) {
      console.error("Get or create chat error:", error);
      alert(error.response?.data?.msg || "Cannot start chat with this user");
    }
  };

  // Fetch available users based on role
  const fetchAvailableUsers = async () => {
    try {
      let url = '';
      if (user.role === 'admin') {
        url = `${API_URL}/ngos`;
      } else if (user.role === 'donor') {
        url = `${API_URL}/donor/ngos`;
      } else if (user.role === 'ngo') {
        if (activeTab === 'admin') {
          url = `${API_URL}/ngo/admin`;
        } else {
          url = `${API_URL}/ngo/donors`;
        }
      }
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        let users = [];
        if (user.role === 'ngo') {
          if (activeTab === 'admin') {
            users = response.data.admin ? [response.data.admin] : [];
          } else {
            users = response.data.donors || [];
          }
        } else {
          users = response.data.ngos || [];
        }
        setAvailableUsers(users);
      }
    } catch (error) {
      console.error("Fetch users error:", error);
    }
  };

  // Handle select chat
  const handleSelectChat = async (chat) => {
    setCurrentChat(chat);
    await fetchMessages(chat._id);
  };

  // Handle send
  const handleSend = async (e) => {
    e.preventDefault();
    if (currentChat && messageInput.trim()) {
      await sendMessage(currentChat._id, messageInput);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  // Format message time
  const formatMessageTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Polling for new messages
  useEffect(() => {
    if (currentChat && token) {
      if (pollingInterval.current) clearInterval(pollingInterval.current);
      
      pollingInterval.current = setInterval(async () => {
        try {
          const response = await axios.get(`${API_URL}/chats/${currentChat._id}/messages`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.data.success) {
            setMessages(response.data.messages);
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 3000);
    }
    
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current);
    };
  }, [currentChat, token]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial fetch
  useEffect(() => {
    fetchChats();
  }, []);

  // Fetch available users when modal opens
  useEffect(() => {
    if (showNewChatModal) {
      fetchAvailableUsers();
    }
  }, [showNewChatModal, activeTab]);

  // Filter users based on search
  const filteredUsers = availableUsers.filter(userItem =>
    (userItem.username || userItem.organizationName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (userItem.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getOtherUser = (chat) => chat?.otherUser;
  const otherUser = getOtherUser(currentChat);

  return (
    <div className="fixed inset-0 bg-gray-100 overflow-hidden">
      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-full md:w-96 bg-white shadow-xl flex flex-col">
          {/* Header */}
          <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Messages</h2>
                <p className="text-emerald-100 text-sm mt-1">
                  {user.role === 'admin' ? 'Chat with NGOs' : user.role === 'donor' ? 'Chat with NGOs' : 'Chat with Admin & Donors'}
                </p>
              </div>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-all group"
              >
                <FaPlus className="text-white text-lg group-hover:rotate-90 transition-transform" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {chats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 text-gray-400">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FaComments className="w-10 h-10 text-gray-300" />
                </div>
                <p className="text-base text-center px-8">No conversations yet</p>
                <p className="text-sm text-center px-8 mt-1">Start a new chat to connect</p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="mt-5 px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition-colors shadow-md"
                >
                  Start a new chat
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {chats.map((chat, idx) => {
                  const participant = chat.otherUser;
                  const isActive = currentChat?._id === chat._id;
                  return (
                    <motion.div
                      key={chat._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleSelectChat(chat)}
                      className={`p-4 cursor-pointer transition-all duration-200 ${
                        isActive 
                          ? 'bg-gradient-to-r from-emerald-50 to-white border-l-4 border-l-emerald-500' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-md">
                            {participant?.organizationName ? (
                              <FaBuilding className="w-5 h-5 text-white" />
                            ) : (
                              <FaUser className="w-5 h-5 text-white" />
                            )}
                          </div>
                          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800 text-base truncate">
                              {participant?.organizationName || participant?.username || 'User'}
                            </h3>
                            <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                              {formatTime(chat.lastMessageTime)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 truncate mt-0.5">
                            {chat.lastMessage || 'No messages yet'}
                          </p>
                        </div>
                        {chat.unreadCount > 0 && (
                          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-sm">
                            <span className="text-white text-xs font-bold">{chat.unreadCount}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-100">
          {currentChat && otherUser ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setCurrentChat(null)}
                    className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaArrowLeft className="text-gray-600" />
                  </button>
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-md">
                      {otherUser?.organizationName ? (
                        <FaBuilding className="w-6 h-6 text-white" />
                      ) : (
                        <FaUser className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 text-lg">
                      {otherUser?.organizationName || otherUser?.username}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <FaCircle className="w-2 h-2 text-green-500" />
                      <span className="text-sm text-gray-500 capitalize">Online</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-500 capitalize">{otherUser?.role}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg, index) => {
                  const isOwn = msg.senderId._id === user.id;
                  const showAvatar = !isOwn && (index === 0 || messages[index - 1]?.senderId._id !== msg.senderId._id);
                  
                  return (
                    <div
                      key={index}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} items-end gap-2`}
                    >
                      {!isOwn && showAvatar && (
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                          <FaUser className="w-4 h-4 text-white" />
                        </div>
                      )}
                      {!isOwn && !showAvatar && <div className="w-8 flex-shrink-0"></div>}
                      
                      <div className={`max-w-[70%] ${!isOwn && !showAvatar ? 'ml-11' : ''}`}>
                        <div
                          className={`rounded-2xl p-3 ${
                            isOwn
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-white text-gray-800 shadow-md border border-gray-100'
                          }`}
                        >
                          <p className="text-sm leading-relaxed break-words">{msg.message}</p>
                          <p className={`text-xs mt-1.5 flex items-center gap-1 ${
                            isOwn ? 'text-emerald-100' : 'text-gray-400'
                          }`}>
                            {formatMessageTime(msg.createdAt)}
                            {isOwn && msg.read && <FaCheckCircle className="w-3 h-3" />}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {loading && (
                  <div className="flex justify-center">
                    <div className="bg-white rounded-full px-4 py-2 shadow-sm">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="bg-white border-t border-gray-200 p-4 shadow-lg">
                <form onSubmit={handleSend} className="flex gap-3">
                  <button
                    type="button"
                    className="p-2.5 text-gray-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                  >
                    <FaPaperclip className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    className="p-2.5 text-gray-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                  >
                    <FaImage className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-gray-50"
                  />
                  <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center gap-2"
                  >
                    <FaPaperPlane className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm font-medium">Send</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-28 h-28 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg">
                  <FaComments className="w-12 h-12 text-emerald-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700 mb-2">Welcome to Chat</h3>
                <p className="text-gray-500 text-base mb-6">Select a conversation to start messaging</p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition-colors shadow-md"
                >
                  Start a new conversation
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal */}
      <AnimatePresence>
        {showNewChatModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600">
                <h3 className="text-xl font-bold text-white">Start New Chat</h3>
                <p className="text-emerald-100 text-sm mt-1">
                  {user.role === 'admin' ? 'Select an NGO to start chatting' : 
                   user.role === 'donor' ? 'Select an NGO to start chatting' :
                   'Select Admin or Donor to start chatting'}
                </p>
              </div>

              {/* NGO Tabs */}
              {user.role === 'ngo' && (
                <div className="flex border-b border-gray-200">
                  <button
                    onClick={() => setActiveTab('admin')}
                    className={`flex-1 py-3 text-sm font-medium transition-all ${
                      activeTab === 'admin' 
                        ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <FaShieldAlt className="inline mr-2" /> Admin
                  </button>
                  <button
                    onClick={() => setActiveTab('donors')}
                    className={`flex-1 py-3 text-sm font-medium transition-all ${
                      activeTab === 'donors' 
                        ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <FaUsers className="inline mr-2" /> Donors
                  </button>
                </div>
              )}

              {/* Search Bar */}
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Users List */}
              <div className="max-h-96 overflow-y-auto">
                {filteredUsers.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    <FaUsers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No users found</p>
                  </div>
                ) : (
                  filteredUsers.map((userItem) => (
                    <div
                      key={userItem._id}
                      onClick={() => getOrCreateChat(userItem._id)}
                      className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-md flex-shrink-0">
                        {userItem.organizationName ? (
                          <FaBuilding className="w-5 h-5 text-white" />
                        ) : (
                          <FaUser className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">
                          {userItem.organizationName || userItem.username}
                        </h4>
                        <p className="text-sm text-gray-500">{userItem.email}</p>
                        <p className="text-xs text-gray-400 capitalize mt-0.5">{userItem.role}</p>
                      </div>
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                  ))
                )}
              </div>

              {/* Close Button */}
              <div className="p-4 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => {
                    setShowNewChatModal(false);
                    setSearchTerm('');
                    setActiveTab('chats');
                  }}
                  className="w-full px-4 py-2.5 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatPage;