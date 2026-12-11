import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaLeaf,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaBox,
  FaTag,
  FaWeight,
  FaSpinner,
  FaCheckCircle
} from "react-icons/fa";

const AvailableDonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [animateTable, setAnimateTable] = useState(false);

  useEffect(() => {
    const fetchAvailableDonations = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please login to view your donations");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          "http://localhost:3000/api/donations/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // ✅ ONLY AVAILABLE DONATIONS
        const availableDonations = res.data.donations.filter(
          (donation) => donation.status === "available"
        );

        setDonations(availableDonations);
        // Trigger table animation after data loads
        setTimeout(() => setAnimateTable(true), 100);
      } catch (err) {
        setError(err.response?.data?.msg || "Failed to fetch donations");
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableDonations();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 flex items-center justify-center p-4 animate-gradient-xy">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full blur-xl opacity-20 animate-pulse"></div>
            <div className="relative w-20 h-20 mx-auto mb-6">
              <FaSpinner className="w-full h-full text-emerald-500 animate-spin" />
            </div>
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent animate-gradient-x">
            Loading Donations
          </h3>
          <p className="text-gray-500 mt-2">Fetching your available contributions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 flex items-center justify-center p-4 animate-gradient-xy">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-md text-center border border-white/20 animate-shake">
          <div className="text-5xl mb-6 text-red-500">⚠️</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Oops!</h3>
          <p className="text-red-600 font-medium mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 py-12 px-4 md:px-8 animate-gradient-xy">
      {/* Decorative animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto mt-12">
        {/* Header with animation */}
        <div className="relative mb-12 text-center transform transition-all duration-700 mt-20">
          <div className="inline-block relative">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent animate-gradient-x">
              Available Donations
            </h1>
            <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-gray-600 mt-4 text-lg animate-fade-in-up">
            These donations are currently available for pickup
          </p>
          
          {/* Animated stats */}
          <div className="mt-8 flex justify-center space-x-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg transform hover:-translate-y-2 transition-all duration-300">
              <div className="text-2xl font-bold text-emerald-600">{donations.length}</div>
              <div className="text-sm text-gray-500">Available Now</div>
            </div>
          </div>
        </div>

        {/* Main table container */}
        <div className={`relative transform transition-all duration-1000 ${animateTable ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          {/* Floating food icons */}
          <div className="absolute -top-6 -right-6 hidden lg:flex space-x-2">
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

          <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20">
            {/* Gradient top border */}
            <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-teal-500 animate-gradient-x"></div>

            {donations.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-6 text-gray-300">📭</div>
                <h3 className="text-2xl font-bold text-gray-700 mb-4">No available donations right now</h3>
                <p className="text-gray-500 mb-8">Start your journey by making your first donation!</p>
                <button
                  onClick={() => window.location.href = '/donate'}
                  className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
                >
                  Make Your First Donation
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white">
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaLeaf className="mr-2" />
                          Food
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaTag className="mr-2" />
                          Category
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaWeight className="mr-2" />
                          Quantity
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaMapMarkerAlt className="mr-2" />
                          Location
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaCalendarAlt className="mr-2" />
                          Expiry
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider">
                        <div className="flex items-center">
                          <FaBox className="mr-2" />
                          Status
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {donations.map((donation, index) => (
                      <tr
                        key={donation._id}
                        className={`hover:bg-gray-50/80 transform transition-all duration-300 hover:scale-[1.01] ${
                          index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/30'
                        }`}
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">{donation.foodName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1.5 inline-flex text-sm leading-5 font-medium rounded-full bg-emerald-50 text-emerald-700 capitalize">
                            {donation.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          <div className="flex items-center">
                            <span className="font-semibold">{donation.quantity}</span>
                            <span className="ml-2 text-sm text-gray-500">{donation.unit}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                          <div className="flex items-center">
                            <FaMapMarkerAlt className="mr-2 text-emerald-500" />
                            {donation.location}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-gray-600">
                            <FaCalendarAlt className="mr-2 text-blue-500" />
                            {donation.expirationDate
                              ? new Date(donation.expirationDate).toLocaleDateString()
                              : "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold inline-flex items-center">
                            <FaCheckCircle className="mr-2" />
                            Available
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Bottom decorative elements */}
        <div className="mt-12 flex justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">✨ Thank you for making a difference! ✨</p>
            <div className="flex space-x-4 justify-center">
              {['💚', '🤝', '🌍', '🙏'].map((emoji, index) => (
                <span 
                  key={index}
                  className="text-2xl animate-float"
                  style={{animationDelay: `${index * 0.3}s`}}
                >
                  {emoji}
                </span>
              ))}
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
          50% { transform: translateY(-10px); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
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
        tr {
          animation: fade-in-up 0.6s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
};

export default AvailableDonations;