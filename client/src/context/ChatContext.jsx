import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ngos, setNgos] = useState([]);
  const [socket, setSocket] = useState(null);
  const pollingInterval = useRef(null);

  // FIX: Get token dynamically each time, not once at the top
  const getToken = () => localStorage.getItem("token");
  const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

  const API_URL = "http://localhost:3000/api/chat";

  // Fetch all chats
  const fetchChats = useCallback(async () => {
    const token = getToken();
    if (!token) {
      console.error("No token found");
      return;
    }
    
    try {
      console.log("Fetching chats with token:", token.substring(0, 20) + "...");
      const response = await axios.get(`${API_URL}/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setChats(response.data.chats);
      }
    } catch (error) {
      console.error("Fetch chats error:", error.response?.data || error.message);
    }
  }, []);

  // Fetch messages for a chat
  const fetchMessages = useCallback(async (chatId) => {
    const token = getToken();
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/chats/${chatId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Fetch messages error:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Send a message
  const sendMessage = useCallback(async (chatId, message) => {
    if (!message.trim()) return null;
    
    const token = getToken();
    if (!token) return null;
    
    try {
      const response = await axios.post(`${API_URL}/chats/${chatId}/messages`, 
        { message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
        // Update last message in chats list
        setChats(prev => prev.map(chat => 
          chat._id === chatId 
            ? { ...chat, lastMessage: message, lastMessageTime: new Date() }
            : chat
        ));
        return response.data.message;
      }
    } catch (error) {
      console.error("Send message error:", error.response?.data || error.message);
      return null;
    }
  }, []);

  // Get or create chat with another user
  const getOrCreateChat = useCallback(async (otherUserId) => {
    const token = getToken();
    if (!token) return null;
    
    try {
      const response = await axios.post(`${API_URL}/chats/user/${otherUserId}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        await fetchChats();
        return response.data.chat;
      }
    } catch (error) {
      console.error("Get or create chat error:", error.response?.data || error.message);
      return null;
    }
  }, [fetchChats]);

  // Fetch NGOs based on role
  const fetchNGOs = useCallback(async () => {
    const token = getToken();
    const user = getUser();
    if (!token) return;
    
    try {
      let url = `${API_URL}/ngos`;
      if (user.role === "donor") {
        url = `${API_URL}/donor/ngos`;
      }
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setNgos(response.data.ngos);
      }
    } catch (error) {
      console.error("Fetch NGOs error:", error.response?.data || error.message);
    }
  }, []);

  // Polling for new messages (since no WebSocket)
  useEffect(() => {
    const token = getToken();
    if (currentChat && token) {
      // Clear existing interval
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
      
      // Poll every 3 seconds for new messages
      pollingInterval.current = setInterval(async () => {
        try {
          const token = getToken();
          if (!token) return;
          
          const response = await axios.get(`${API_URL}/chats/${currentChat._id}/messages`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.data.success) {
            setMessages(response.data.messages);
          }
        } catch (error) {
          console.error("Polling error:", error.response?.data || error.message);
        }
      }, 3000);
    }
    
    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, [currentChat]);

  // Initial fetch
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    
    if (token) {
      console.log("Initial fetch - Token exists, user role:", user.role);
      fetchChats();
      if (user.role === "admin" || user.role === "donor") {
        fetchNGOs();
      }
    } else {
      console.log("No token found on initial load");
    }
  }, [fetchChats, fetchNGOs]);

  // Mark chat as read when viewing
  useEffect(() => {
    if (currentChat) {
      // Update unread count in chats list
      setChats(prev => prev.map(chat => 
        chat._id === currentChat._id 
          ? { ...chat, unreadCount: 0 }
          : chat
      ));
    }
  }, [currentChat]);

  return (
    <ChatContext.Provider value={{
      chats,
      currentChat,
      setCurrentChat,
      messages,
      loading,
      ngos,
      fetchChats,
      fetchMessages,
      sendMessage,
      getOrCreateChat,
      fetchNGOs
    }}>
      {children}
    </ChatContext.Provider>
  );
};