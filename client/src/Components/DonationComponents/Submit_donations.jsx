import React, { useState, useEffect } from "react";
import axios from "axios";

const Donation = () => {
  const [formData, setFormData] = useState({
    foodName: "",
    category: "",
    quantity: "",
    unit: "kg",
    expirationDate: "",
    location: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [animateSuccess, setAnimateSuccess] = useState(false);

  // ✅ MATCH BACKEND ENUM
  const categories = [
    { label: "Bakery Items", value: "bakery" },
    { label: "Dairy Products", value: "dairy" },
    { label: "Cooked Food", value: "cooked" },
    { label: "Uncooked Food", value: "uncooked" },
    { label: "Other", value: "other" },
  ];

  const units = [
    { value: "kg", icon: "⚖️" },
    { value: "pieces", icon: "🍞" },
    { value: "liters", icon: "🥛" },
  ];

  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => {
        setAnimateSuccess(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [submitted]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to donate food");
        setIsSubmitting(false);
        return;
      }

      await axios.post(
        "http://localhost:3000/api/donations",
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      setSubmitted(true);
      setFormData({
        foodName: "",
        category: "",
        quantity: "",
        unit: "kg",
        expirationDate: "",
        location: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit donation. Try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 flex items-center justify-center p-4">
        <div className={`relative max-w-md w-full transform transition-all duration-1000 ${animateSuccess ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          {/* Animated background effects */}
          <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-3xl blur-xl opacity-20 animate-pulse"></div>
          
          {/* Confetti effect elements */}
          <div className="absolute -top-10 left-10 w-6 h-6 bg-yellow-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="absolute -top-5 right-12 w-4 h-4 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
          <div className="absolute top-5 -left-5 w-5 h-5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
          
          <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 text-center border border-white/20">
            {/* Animated checkmark */}
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-emerald-500/30 rounded-full animate-ping"></div>
              <div className="relative w-24 h-24 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-6 transform transition-all duration-500 hover:scale-110 hover:rotate-12">
                <svg 
                  className="w-12 h-12 text-white" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M5 13l4 4L19 7" 
                    className="stroke-dasharray-50 stroke-dashoffset-50 animate-draw"
                    style={{
                      animation: 'draw 0.8s ease-out forwards',
                      strokeDasharray: 50,
                      strokeDashoffset: 50,
                    }}
                  />
                </svg>
              </div>
            </div>
            
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent animate-gradient-x">
              Donation Submitted!
            </h2>
            <p className="text-gray-600 mb-8 text-lg">
              Thank you for your generosity! 💚
            </p>
            <p className="text-gray-500 mb-10">
              Your contribution helps reduce food waste and feed those in need.
            </p>
            
            {/* Floating hearts */}
            <div className="mb-10 flex justify-center space-x-2">
              {['❤️', '💚', '💙', '🧡', '💜'].map((heart, index) => (
                <span 
                  key={index}
                  className="text-2xl animate-float"
                  style={{animationDelay: `${index * 0.2}s`}}
                >
                  {heart}
                </span>
              ))}
            </div>
            
            {/* Back to Home Button */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <button
                onClick={() => window.location.href = '/'} // Change this to your routing method
                className="relative w-full group overflow-hidden"
              >
                {/* Button background effects */}
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-400 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-gradient-x"></div>
                
                {/* Main button */}
                <div className="relative px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl text-white font-bold text-lg transform transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-2xl flex items-center justify-center">
                  <span className="flex items-center space-x-3">
                    <svg 
                      className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M10 19l-7-7m0 0l7-7m-7 7h18" 
                      />
                    </svg>
                    <span>Back to Home</span>
                  </span>
                </div>
                
                {/* Ripple effect on click */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </div>
              </button>
              
              {/* Optional: Add a secondary action */}
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 text-emerald-600 hover:text-emerald-700 font-medium text-sm transition-colors duration-300 hover:underline"
              >
                Make Another Donation
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 py-8 px-4 animate-gradient-xy">
      <div className="max-w-4xl mx-auto">
        {/* Decorative animated background elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative">
          {/* Animated card with glass effect */}
          <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 transform transition-all duration-500 hover:shadow-3xl">
            {/* Gradient top border */}
            <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-teal-500 animate-gradient-x"></div>
            
            <div className="p-8 md:p-12">
              {/* Animated header */}
              <div className="text-center mb-10">
                <div className="inline-block relative">
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent animate-gradient-x">
                    Donate Food
                  </h1>
                  <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full animate-pulse"></div>
                </div>
                <p className="text-gray-600 mt-4 text-lg animate-fade-in-up">
                  Help reduce food waste and support your community
                </p>
              </div>

              {/* Floating food icons */}
              <div className="absolute top-8 right-8 flex space-x-2">
                {['🍎', '🥖', '🥛', '🍲', '🥗'].map((icon, index) => (
                  <span 
                    key={index}
                    className="text-2xl opacity-30 hover:opacity-100 hover:scale-125 transition-all duration-300 animate-float"
                    style={{animationDelay: `${index * 0.5}s`}}
                  >
                    {icon}
                  </span>
                ))}
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl animate-shake">
                  <p className="text-red-600 text-center font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Food Name */}
                <div className="group">
                  <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-emerald-600 transition-colors">
                    Food Name
                  </label>
                  <input
                    type="text"
                    name="foodName"
                    value={formData.foodName}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Fresh Bread, Milk, Vegetables..."
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl bg-white/50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200 focus:ring-opacity-50 outline-none transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
                  />
                </div>

                {/* Category */}
                <div className="group">
                  <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-cyan-600 transition-colors">
                    Food Category
                  </label>
                  <div className="relative">
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl bg-white/50 appearance-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-200 focus:ring-opacity-50 outline-none transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
                    >
                      <option value="" className="text-gray-400">Select a category</option>
                      {categories.map((c) => (
                        <option key={c.value} value={c.value} className="py-2">
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-6 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Quantity + Unit */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-teal-600 transition-colors">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      min="1"
                      required
                      placeholder="Enter amount"
                      className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl bg-white/50 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 focus:ring-opacity-50 outline-none transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
                    />
                  </div>
                  
                  <div className="group">
                    <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-teal-600 transition-colors">
                      Unit
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {units.map((unit) => (
                        <button
                          key={unit.value}
                          type="button"
                          onClick={() => setFormData(prev => ({...prev, unit: unit.value}))}
                          className={`px-4 py-3 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                            formData.unit === unit.value 
                              ? 'border-emerald-500 bg-emerald-50 shadow-lg scale-105' 
                              : 'border-gray-200 bg-white/50 hover:border-emerald-300'
                          }`}
                        >
                          <div className="text-xl mb-1">{unit.icon}</div>
                          <span className="text-sm font-medium capitalize">{unit.value}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Expiration Date */}
                <div className="group">
                  <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-cyan-600 transition-colors">
                    Expiration Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="expirationDate"
                      value={formData.expirationDate}
                      onChange={handleChange}
                      className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl bg-white/50 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-200 focus:ring-opacity-50 outline-none transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
                    />
                    <div className="absolute right-6 top-1/2 transform -translate-y-1/2">
                      <span className="text-gray-400">📅</span>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="group">
                  <label className="block text-sm font-medium text-gray-700 mb-2 group-hover:text-emerald-600 transition-colors">
                    Pickup Location
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      placeholder="Enter address or landmark"
                      className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl bg-white/50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200 focus:ring-opacity-50 outline-none transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
                    />
                    <div className="absolute right-6 top-1/2 transform -translate-y-1/2">
                      <span className="text-gray-400">📍</span>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="relative w-full group overflow-hidden"
                  >
                    {/* Button background effects */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 via-cyan-600 to-teal-600 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-gradient-x"></div>
                    
                    {/* Main button */}
                    <div className="relative px-8 py-5 bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-2xl text-white font-bold text-xl transform transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-2xl flex items-center justify-center">
                      <span className="flex items-center space-x-3">
                        {isSubmitting ? (
                          <>
                            <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Submitting Donation...</span>
                          </>
                        ) : (
                          <>
                            <span className="text-2xl">🍽️</span>
                            <span>Submit Donation</span>
                            <svg className="w-5 h-5 transform group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Add custom animation keyframes to global styles */}
      <style jsx global>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes gradient-xy {
          0%, 100% { background-position: 0% 0%; }
          50% { background-position: 100% 100%; }
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes draw {
          to { stroke-dashoffset: 0; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-gradient-x {
          animation: gradient-x 3s ease infinite;
          background-size: 200% 200%;
        }
        .animate-gradient-xy {
          animation: gradient-xy 15s ease infinite;
          background-size: 400% 400%;
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Donation;