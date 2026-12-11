import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FaUser,
  FaEnvelope,
  FaHome,
  FaUsersCog,
  FaLock,
  FaBuilding,
  FaPhone,
  FaKey,
} from "react-icons/fa";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    address: "",
    role: "",
    password: "",
    organizationName: "",
    contactInfo: "",
    adminSecretKey: "",
  });

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msgType, setMsgType] = useState(""); // 🔥 NEW: For success/error color

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setMsgType("");

    // ---------- FRONTEND VALIDATION ---------- //

    if (!formData.username.trim()) {
      return setMessage("Username is required.") || setMsgType("error");
    }

    if (formData.username.length < 3) {
      return (
        setMessage("Username must be at least 3 characters long.") ||
        setMsgType("error")
      );
    }

    if (!formData.email.trim()) {
      return setMessage("Email is required.") || setMsgType("error");
    }

    // Simple email validation
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      return setMessage("Invalid email format.") || setMsgType("error");
    }

    if (!formData.address.trim()) {
      return setMessage("Address is required.") || setMsgType("error");
    }

    if (formData.address.length < 5) {
      return (
        setMessage("Address must be at least 5 characters long.") ||
        setMsgType("error")
      );
    }

    if (!formData.role) {
      return setMessage("Please select a role.") || setMsgType("error");
    }

    if (!formData.password.trim()) {
      return setMessage("Password is required.") || setMsgType("error");
    }

    if (formData.password.length < 6) {
      return (
        setMessage("Password must be at least 6 characters long.") ||
        setMsgType("error")
      );
    }

    // ------- Conditional Role Validations ------- //

    if (formData.role === "ngo") {
      if (!formData.organizationName.trim() || !formData.contactInfo.trim()) {
        return (
          setMessage("NGOs must provide organization name and contact info.") ||
          setMsgType("error")
        );
      }
    }

    if (formData.role === "admin" && !formData.adminSecretKey.trim()) {
      return (
        setMessage("Admin secret key is required.") || setMsgType("error")
      );
    }

    // ---------- SEND TO BACKEND AFTER VALIDATION PASSES ---------- //

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/registration",
        formData,
        { headers: { "Content-Type": "application/json" } }
      );

      setMessage(response.data.msg || "Registered successfully.");
      setMsgType("success");

      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      // Extract backend message
      const backendMsg =
        error.response?.data?.message || // <-- this catches "Email already exists"
        error.response?.data?.msg ||
        "❌ Registration failed.";

      setMessage(backendMsg);
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center bg-gradient-to-br from-green-200 to-green-500 p-4">
      {/* LEFT SECTION */}
      <div className="hidden md:flex flex-col w-1/2 text-white px-10">
        <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">
          Zero Hunger Network 🍃
        </h1>
        <p className="text-lg text-green-900 font-semibold">
          Join our mission to reduce food waste and help communities in need.
        </p>
        <div className="text-7xl mt-10 animate-bounce">🥗</div>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="w-full md:w-1/2 max-w-md bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition"
      >
        <h2 className="text-3xl font-bold text-center text-green-700 mb-6">
          Create an Account
        </h2>

        {/* Username */}
        <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
          <FaUser className="text-[20px] text-green-500 mr-3" />
          <input
            name="username"
            className="w-full bg-transparent outline-none border-none"
            placeholder="Username"
            onChange={handleChange}
          />
        </div>

        {/* Email */}
        <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
          <FaEnvelope className="text-[20px] text-green-500 mr-3" />
          <input
            name="email"
            className="w-full bg-transparent outline-none border-none"
            placeholder="Email"
            onChange={handleChange}
          />
        </div>

        {/* Address */}
        <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
          <FaHome className="text-[20px] text-green-500 mr-3" />
          <input
            name="address"
            className="w-full bg-transparent outline-none border-none"
            placeholder="Address"
            onChange={handleChange}
          />
        </div>

        {/* Role */}
        <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
          <FaUsersCog className="text-[20px] text-green-500 mr-3" />
          <select
            name="role"
            className="w-full bg-transparent outline-none border-none"
            onChange={handleChange}
          >
            <option value="">Select Role</option>
            <option value="donor">Donor</option>
            <option value="ngo">NGO</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* NGO Fields */}
        {formData.role === "ngo" && (
          <>
            <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
              <FaBuilding className="text-[20px] text-green-500 mr-3" />
              <input
                name="organizationName"
                className="w-full bg-transparent outline-none border-none"
                placeholder="Organization Name"
                onChange={handleChange}
              />
            </div>

            <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
              <FaPhone className="text-[20px] text-green-500 mr-3" />
              <input
                name="contactInfo"
                className="w-full bg-transparent outline-none border-none"
                placeholder="Contact Info"
                onChange={handleChange}
              />
            </div>
          </>
        )}

        {/* Admin Secret Key */}
        {formData.role === "admin" && (
          <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
            <FaKey className="text-[20px] text-green-500 mr-3" />
            <input
              name="adminSecretKey"
              className="w-full bg-transparent outline-none border-none"
              placeholder="Admin Secret Key"
              onChange={handleChange}
            />
          </div>
        )}

        {/* Password */}
        <div className="flex items-center bg-[#f7f7f7] border border-[#ccc] p-3 rounded-xl mb-3">
          <FaLock className="text-[20px] text-green-500 mr-3" />
          <input
            type="password"
            name="password"
            className="w-full bg-transparent outline-none border-none"
            placeholder="Password"
            onChange={handleChange}
          />
        </div>

        {/* Submit Button */}
        <button
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white p-3 font-bold rounded-lg mt-4"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {/* 🔥 Backend Message */}
        {message && (
          <p
            className={`mt-4 text-center font-semibold ${
              msgType === "error" ? "text-red-600" : "text-green-700"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Register;