import React, { useState, useEffect, useRef } from 'react';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/ContextApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProfileForm from '../Components/profile/ProfileForm';
import ProfileStats from '../Components/profile/ProfileStats';
import ProfileHeader from '../Components/profile/ProfileHeader';
import { FaLeaf, FaRecycle, FaHeart, FaUsers } from "react-icons/fa";
import Navbar from '../Components/Home/Navbar';

const ProfilePage = () => {
  const { profile, loading, error, fetchProfile } = useProfile();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('edit');
  
  const sectionRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setMousePosition({ x, y });
      }
    };

    const section = sectionRef.current;
    section?.addEventListener("mousemove", handleMouseMove);

    return () => {
      section?.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  if (loading) {
    return (
      <section
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #070e20 0%, #0a1429 25%, #101f3e 50%, #1c2a4a 75%, #273758 100%)",
        }}
      >
        <LoadingSpinner size="large" />
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #070e20 0%, #0a1429 25%, #101f3e 50%, #1c2a4a 75%, #273758 100%)",
        }}
      >
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <button
            onClick={fetchProfile}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <style>
        {`
          .gradient-text {
            background: linear-gradient(45deg, #10b981, #34d399, #22d3ee, #a78bfa);
            background-size: 300% 300%;
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        `}
      </style>
      <Navbar/>
      <section
        ref={sectionRef}
        className="mt-15 relative w-full min-h-screen py-8 px-4 md:px-12 lg:px-16 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #070e20 0%, #0a1429 25%, #101f3e 50%, #1c2a4a 75%, #273758 100%)",
        }}
      >
        {/* Static Background Elements - No animations */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Geometric pattern - Very subtle */}
          <div 
            className="absolute inset-0 opacity-2"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%2310b981'/%3E%3C/svg%3E")`,
              backgroundSize: '50px 50px'
            }}
          />
          
          {/* Static icons - No animation */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            {[FaLeaf, FaRecycle, FaHeart, FaUsers].map((Icon, index) => (
              <div
                key={index}
                className="absolute flex items-center justify-center"
                style={{
                  width: '40px',
                  height: '40px',
                  color: `rgba(${100 + index * 40}, ${185 + index * 20}, ${129 - index * 20}, 0.15)`,
                  transform: `rotate(${index * 90}deg) translateX(120px) rotate(-${index * 90}deg)`,
                }}
              >
                <Icon className="text-2xl" />
              </div>
            ))}
          </div>
          
          {/* Static rings - No animation */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            {[1, 2, 3, 4].map((ring) => (
              <div
                key={ring}
                className="absolute border border-emerald-500/5 rounded-full"
                style={{
                  width: `${150 + ring * 80}px`,
                  height: `${150 + ring * 80}px`,
                }}
              />
            ))}
          </div>
          
          {/* Static subtle accent at bottom */}
          <div 
            className="absolute bottom-0 left-0 w-full h-24 md:h-32"
            style={{
              background: "linear-gradient(to top, rgba(16, 185, 129, 0.03), transparent)",
            }}
          />
        </div>

        {/* Original Content - Keep it exactly the same */}
        <div className="relative z-10 max-w-6xl mx-auto">
          {/* Profile Header */}
          <ProfileHeader 
            profile={profile} 
            user={user}
          />

          {/* Tabs - Made darker */}
          <div className="flex space-x-1 bg-gray-800/80 backdrop-blur-sm rounded-xl p-1 mb-8 max-w-2xl mx-auto border border-gray-700/50">
            {['edit', 'stats'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 px-6 rounded-lg text-sm font-medium transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-md'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                {tab === 'edit' && 'Edit Profile'}
                {tab === 'stats' && 'Statistics'}
              </button>
            ))}
          </div>

          {/* Tab Content - Made darker */}
          <div className="bg-gray-900/60 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700/30">
            {activeTab === 'edit' && (
              <ProfileForm profile={profile} />
            )}
            
            {activeTab === 'stats' && (
              <ProfileStats profile={profile} />
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default ProfilePage;