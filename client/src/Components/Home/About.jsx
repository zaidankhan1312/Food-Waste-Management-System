import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import img1 from '../../assets/22.webp'

const About = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/stats/stats");
        setStats(res.data.stats);
      } catch (error) {
        console.error("Failed to load stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #475569 75%, #64748b 100%)",
          backgroundSize: "400% 400%",
        }}
      >
        <div className="relative z-10 text-center">
          <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600 mb-4">
            Loading Impact Data...
          </div>
          <div className="w-24 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 mx-auto rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex flex-col items-center justify-center px-4 md:px-12 lg:px-16 py-16 md:py-24 overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #475569 75%, #64748b 100%)",
        backgroundSize: "400% 400%",
        animation: "gradientShift 20s ease infinite",
      }}
    >
      {/* Animated Background Elements - Inline styles only */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Geometric pattern */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%2310b981'/%3E%3C/svg%3E")`,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Wave animation at bottom */}
        <div 
          className="absolute bottom-0 left-0 w-full h-32 md:h-48"
          style={{
            background: "linear-gradient(to top, rgba(16, 185, 129, 0.1), transparent)",
            clipPath: "polygon(0% 45%, 15% 44%, 30% 50%, 45% 60%, 60% 65%, 75% 60%, 90% 55%, 100% 45%, 100% 100%, 0% 100%)",
            animation: "wave 10s ease-in-out infinite",
          }}
        />
        
        {/* Pulsing rings */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          {[1, 2, 3, 4].map((ring) => (
            <div
              key={ring}
              className="absolute border-2 border-emerald-500/10 rounded-full"
              style={{
                width: `${150 + ring * 80}px`,
                height: `${150 + ring * 80}px`,
                animation: `pulseRing ${6 + ring * 1.5}s ease-in-out infinite`,
                animationDelay: `${ring * 0.8}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 hover:border-emerald-400/50 transition-all duration-300 mb-6">
            <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
            <span className="text-white font-medium text-base md:text-lg">
              🌟 Our Platform Impact
            </span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500">
              About Our
            </span>
            <br />
            <span className="text-white">
              Sustainable <span className="text-emerald-300">Mission</span>
            </span>
          </h1>
          
          <div className="w-32 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 mx-auto mb-8 rounded-full" />
        </div>

        {/* DYNAMIC STATS CARDS ABOVE BACKGROUND IMAGE */}
        <div className="mb-16 relative">
          {/* Main container with box-like styling */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/20 bg-gray-900/50">
            {/* Background Image Container - Acts like a box */}
            <div className="relative min-h-[300px] md:min-h-[400px] lg:min-h-[500px]">
              {/* Background Image - Full size */}
              <img 
                src={img1} 
                alt="Food donation impact" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              
              {/* Very light Gray Shade Overlay for subtle effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 via-gray-800/30 to-gray-900/20 z-10"></div>
              
              {/* Additional subtle gradient for depth */}
              <div className="absolute inset-0 bg-gradient-to-r from-gray-900/10 via-transparent to-gray-900/10 z-5"></div>
              
              {/* Dynamic Stats Cards Floating Above */}
              <div className="relative z-20 p-6 md:p-8 lg:p-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
                  <DynamicStatCard 
                    value={stats.totalDonations} 
                    label="Total Donations" 
                    icon="📦"
                    color="from-emerald-400/10 to-green-400/10"
                  />
                  <DynamicStatCard 
                    value={stats.availableDonations} 
                    label="Available Food" 
                    icon="🍽️"
                    color="from-teal-400/10 to-cyan-400/10"
                  />
                  <DynamicStatCard 
                    value={stats.pickedUpDonations} 
                    label="Picked Up" 
                    icon="🚚"
                    color="from-blue-400/10 to-indigo-400/10"
                  />
                  <DynamicStatCard 
                    value={stats.totalPickups} 
                    label="Approved Pickups" 
                    icon="✅"
                    color="from-purple-400/10 to-pink-400/10"
                  />
                  <DynamicStatCard 
                    value={stats.ngos} 
                    label="Partner NGOs" 
                    icon="🤝"
                    color="from-amber-400/10 to-orange-400/10"
                  />
                  <DynamicStatCard 
                    value={stats.donors} 
                    label="Registered Donors" 
                    icon="👥"
                    color="from-rose-400/10 to-red-400/10"
                  />
                </div>
              </div>
            </div>
            
            {/* Content below the image (optional padding) */}
            <div className="p-8 md:p-10 lg:p-12">
              <div className="text-center">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                  Real-Time Impact Tracking
                </h3>
                <p className="text-white/80 text-lg max-w-3xl mx-auto">
                  Our platform connects food donors with NGOs in real-time, ensuring surplus food reaches those in need while reducing waste.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* IMPACT SECTION */}
        <div className="mt-16">
          <div 
            className="relative bg-gradient-to-br from-emerald-600/20 to-teal-700/20 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-white/10 shadow-2xl max-w-6xl mx-auto overflow-hidden"
            style={{
              animation: 'floatUp 6s ease-in-out infinite',
            }}
          >
            {/* Glow effect */}
            <div className="absolute -inset-8">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 to-teal-400/10 rounded-3xl blur-2xl"></div>
            </div>
            
            <div className="relative z-10 text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">
                Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Real Impact</span>
              </h3>
              
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/10 rounded-full mb-8">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-white font-medium">
                  Making a Difference Every Day
                </span>
              </div>
              
              <p className="text-white/90 text-lg md:text-xl leading-relaxed max-w-3xl mx-auto">
                With <strong className="text-emerald-300">{stats.totalDonations}+</strong> food donations
                and <strong className="text-emerald-300">{stats.totalPickups}+</strong> successful pickups,
                our platform is actively reducing food waste and supporting
                communities every single day.
              </p>
              
              {/* Impact stats row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
                {[
                  { value: `${Math.round(stats.totalDonations / 1000)}K+`, label: "Meals Provided" },
                  { value: `${Math.round(stats.ngos / 10)}0+`, label: "Cities Covered" },
                  { value: "24/7", label: "Active Service" },
                  { value: "100%", label: "Transparent" },
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <div className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 mb-2">
                      {item.value}
                    </div>
                    <div className="text-white/80 text-sm">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const StatCard = ({ value, label, icon, delay }) => (
  <div 
    className="text-center bg-white/5 rounded-xl p-4 border border-white/10 hover:border-emerald-400/30 transition-all duration-300 hover:scale-105 group"
    style={{
      animation: `floatUp 3s ease-in-out infinite`,
      animationDelay: delay,
    }}
  >
    <div className="text-3xl mb-2 transform group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <div className="text-2xl md:text-3xl font-bold text-white mb-1">
      {value}+
    </div>
    <div className="text-white/70 text-xs md:text-sm">{label}</div>
    <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/0 to-teal-500/0 rounded-xl group-hover:from-emerald-400/10 group-hover:to-teal-500/10 transition-all duration-300 -z-10"></div>
  </div>
);

const DynamicStatCard = ({ value, label, icon, color }) => (
  <div className={`bg-gradient-to-br ${color} backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-white/15 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
    <div className="flex items-center gap-3 md:gap-4 mb-4">
      <div className="bg-white/10 backdrop-blur-xs text-white p-3 md:p-4 rounded-xl">
        <div className="text-2xl md:text-3xl">{icon}</div>
      </div>
      <div>
        <h4 className="text-lg md:text-xl font-bold text-white drop-shadow-sm">{label}</h4>
      </div>
    </div>
    <div className="text-3xl md:text-4xl font-bold text-white mb-2 drop-shadow-sm">{value}+</div>
    <div className="text-white/85 text-sm">Live data from our platform</div>
  </div>
);

export default About;