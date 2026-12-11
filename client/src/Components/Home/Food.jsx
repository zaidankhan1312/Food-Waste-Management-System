import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Food = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Add navigation hook

  // 🔹 FETCH ALL DONATIONS (same logic as AvailableDonations)
  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/donations");
        setFoodItems(res.data.donations || []);
      } catch (err) {
        setError(err.response?.data?.msg || "Failed to load donations");
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  // 🔹 BACKEND CATEGORIES
  const categories = [
    { id: "all", name: "All Items" },
    { id: "bakery", name: "Bakery" },
    { id: "dairy", name: "Dairy" },
    { id: "cooked", name: "Cooked" },
    { id: "uncooked", name: "Uncooked" },
    { id: "other", name: "Other" },
  ];

  // 🔹 EXPIRY LOGIC (real)
  const getExpiry = (date) => {
    if (!date) return { text: "No expiry", color: "bg-red-500/20 text-red-800 backdrop-blur-sm" };

    const today = new Date();
    const expiry = new Date(date);
    const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (days <= 0)
      return { text: "Expired", color: "bg-red-500/20 text-red-800 backdrop-blur-sm" };
    if (days <= 2)
      return { text: `${days} day(s) left`, color: "bg-yellow-500/20 text-yellow-800 backdrop-blur-sm" };

    return { text: `${days} days left`, color: "bg-green-500/20 text-green-800 backdrop-blur-sm" };
  };

  // 🔹 FILTER BY CATEGORY
  const filteredItems =
    activeCategory === "all"
      ? foodItems
      : foodItems.filter((item) => item.category === activeCategory);

  // 🔹 CARD (UPDATED WITH MORE TRANSPARENCY)
  const FoodItemCard = ({ item }) => {
    const expiry = getExpiry(item.expirationDate);

    return (
      <div className="bg-white/20 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/30 hover:shadow-2xl transition-all duration-300 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-white drop-shadow-lg">
            {item.foodName}
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${expiry.color}`}>
            {expiry.text}
          </span>
        </div>

        <div className="mb-6">
          <div className="inline-block px-4 py-2 bg-emerald-500/20 backdrop-blur-sm rounded-full border border-emerald-500/30">
            <span className="text-emerald-100 font-semibold capitalize drop-shadow-md">
              {item.category}
            </span>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center mr-3 shadow-md">
              <span className="text-white font-semibold">
                {(item.donorId?.username || "A").charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm text-white/80">Donated By</p>
              <p className="font-semibold text-white drop-shadow-md">{item.donorId?.username || "Anonymous"}</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-sm p-4 rounded-xl border border-emerald-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Quantity</p>
                <p className="text-2xl font-bold text-white drop-shadow-md">{item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-white/80">Unit</p>
                <p className="text-lg font-semibold text-emerald-100 drop-shadow-md">{item.unit}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Updated VIEW DETAILS button with navigation */}
        <button 
          onClick={() => navigate("/AvailableDonations")}
          className="w-full bg-gradient-to-r from-emerald-500/80 to-green-500/80 hover:from-emerald-500 hover:to-green-500 text-white py-3.5 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg border border-white/30"
        >
          VIEW DETAILS
        </button>
      </div>
    );
  };

  // 🔹 LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        <div className="bg-white/20 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-white/30">
          <div className="w-16 h-16 border-4 border-emerald-500/50 border-t-emerald-400 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-white text-lg text-center drop-shadow-md">Loading donations...</p>
        </div>
      </div>
    );
  }

  // 🔹 ERROR
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        <div className="bg-white/20 backdrop-blur-sm p-8 rounded-2xl shadow-2xl max-w-md text-center border border-white/30">
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
            <span className="text-3xl text-red-300">❌</span>
          </div>
          <p className="text-red-200 text-lg font-medium drop-shadow-md">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-3 bg-gradient-to-r from-emerald-500/80 to-green-500/80 hover:from-emerald-500 hover:to-green-500 text-white rounded-xl transition-colors font-semibold border border-white/30"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-12 px-4"
      style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/30"></div>
      
      <div className="relative z-10">
        {/* Heading */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-2xl">
            Donation History
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed drop-shadow-lg">
            Browse all food donations shared on the platform
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-6 py-3 font-semibold rounded-xl transition-all duration-300 backdrop-blur-sm ${
                activeCategory === category.id
                  ? "bg-gradient-to-r from-emerald-500/80 to-green-500/80 text-white shadow-lg scale-105 border border-emerald-400"
                  : "bg-white/20 text-white hover:bg-white/30 border border-white/30 hover:border-emerald-400"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Main Content Container with Glass Effect */}
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 mb-12 border border-white/20">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
                Previous Donations
              </h2>
              <p className="text-lg text-white/80">
                Real donations fetched directly from the system
              </p>
            </div>

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map((item) => (
                  <FoodItemCard key={item._id} item={item} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white/10 backdrop-blur-sm rounded-2xl shadow-sm border border-white/20">
                <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-emerald-500/30">
                  <span className="text-4xl text-emerald-200">📦</span>
                </div>
                <p className="text-2xl text-white font-medium mb-2 drop-shadow-md">
                  No donation history found
                </p>
                <p className="text-white/70">
                  Try selecting a different category
                </p>
              </div>
            )}
          </div>

          {/* Footer Message */}
          <div className="text-center">
            <div className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-xl rounded-2xl border border-emerald-500/30">
              <span className="text-3xl text-emerald-200">🌱</span>
              <p className="text-white font-semibold text-lg drop-shadow-md">
                Thank you for helping reduce food waste
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Food;