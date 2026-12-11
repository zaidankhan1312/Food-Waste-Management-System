import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiPackage, FiUsers, FiAward, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import { useProfile } from '../../context/ProfileContext';

const ProfileStats = ({ profile }) => {
  const [stats, setStats] = useState(profile?.stats || {
    totalDonations: 0,
    totalFoodSaved: 0,
    peopleFed: 0,
    completedPickups: 0
  });

  const { getUserStats } = useProfile();
  const userRole = profile?.userId?.role || 'donor';

  useEffect(() => {
    const fetchStats = async () => {
      const updatedStats = await getUserStats();
      if (updatedStats) {
        setStats(updatedStats);
      }
    };
    fetchStats();
  }, []);

  const achievements = userRole === 'donor' ? [
    { title: 'First Donation', unlocked: stats.totalDonations > 0, icon: '🎉', description: 'Made your first food donation' },
    { title: 'Food Hero', unlocked: stats.totalFoodSaved >= 50, icon: '🦸', description: 'Saved 50+ kg of food' },
    { title: 'Community Builder', unlocked: stats.peopleFed >= 100, icon: '👥', description: 'Fed 100+ people' },
    { title: 'Regular Donor', unlocked: stats.totalDonations >= 5, icon: '📅', description: 'Made 5+ donations' },
    { title: 'Impact Leader', unlocked: stats.totalFoodSaved >= 200, icon: '🏆', description: 'Saved 200+ kg of food' }
  ] : [
    { title: 'First Pickup', unlocked: stats.completedPickups > 0, icon: '🚚', description: 'Completed first pickup' },
    { title: 'Community Hero', unlocked: stats.peopleFed >= 200, icon: '🦸', description: 'Fed 200+ people' },
    { title: 'Efficient Team', unlocked: stats.completedPickups >= 10, icon: '👥', description: 'Completed 10+ pickups' },
    { title: 'Food Rescuer', unlocked: stats.totalFoodSaved >= 100, icon: '🥦', description: 'Rescued 100+ kg food' },
    { title: 'Reliable Partner', unlocked: stats.completedPickups >= 20, icon: '⭐', description: '20+ completed pickups' }
  ];

  return (
    <div className="p-8 bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Header Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Your <span className="text-emerald-600">Impact</span> Dashboard
        </h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Every donation counts. Every meal matters. See how you're making a difference.
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Your Impact Statistics</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border-2 border-emerald-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <FiPackage className="text-emerald-600 text-2xl" />
              </div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">{stats.totalDonations}</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {userRole === 'donor' ? 'Total Donations' : 'Pickups Requested'}
              </h3>
              <p className="text-gray-600 text-sm">
                {userRole === 'donor' ? 'Number of donations made' : 'Number of pickup requests made'}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-emerald-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <FiTrendingUp className="text-emerald-600 text-2xl" />
              </div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">{stats.totalFoodSaved} kg</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Food Saved</h3>
              <p className="text-gray-600 text-sm">Total food prevented from waste</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-emerald-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <FiUsers className="text-emerald-600 text-2xl" />
              </div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">{stats.peopleFed}</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">People Fed</h3>
              <p className="text-gray-600 text-sm">Estimated people helped with meals</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-emerald-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <FiCheckCircle className="text-emerald-600 text-2xl" />
              </div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">{stats.completedPickups}</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {userRole === 'donor' ? 'Active Requests' : 'Completed Pickups'}
              </h3>
              <p className="text-gray-600 text-sm">
                {userRole === 'donor' ? 'Currently active requests' : 'Successfully completed pickups'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className={`rounded-2xl p-6 border-2 transition-all duration-300 transform hover:scale-105 ${
                achievement.unlocked
                  ? 'bg-white border-emerald-300 shadow-lg hover:shadow-xl'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="text-center">
                <div className="text-4xl mb-4">{achievement.icon}</div>
                <div className="mb-3">
                  {achievement.unlocked ? (
                    <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-sm font-medium">
                      Locked
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-semibold text-gray-800 mb-2">{achievement.title}</h4>
                <p className="text-sm text-gray-600">{achievement.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Goals Section */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Progress Towards Goals</h2>
        <div className="bg-white rounded-2xl p-8 border-2 border-emerald-100 shadow-lg">
          <div className="space-y-8">
            <div>
              <div className="flex justify-between mb-3">
                <span className="text-lg font-semibold text-gray-800">
                  {userRole === 'donor' ? 'Next Donation Milestone' : 'Next Pickup Milestone'}
                </span>
                <span className="text-lg font-bold text-emerald-600">
                  {userRole === 'donor' ? `${stats.totalDonations}/10` : `${stats.completedPickups}/15`}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-emerald-400 to-green-400 h-4 rounded-full transition-all duration-500" 
                  style={{ 
                    width: `${Math.min(
                      (userRole === 'donor' ? stats.totalDonations / 10 : stats.completedPickups / 15) * 100, 
                      100
                    )}%` 
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-3">
                <span className="text-lg font-semibold text-gray-800">Food Saving Goal</span>
                <span className="text-lg font-bold text-emerald-600">{stats.totalFoodSaved}/500 kg</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-emerald-400 to-green-400 h-4 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((stats.totalFoodSaved / 500) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-3">
                <span className="text-lg font-semibold text-gray-800">Community Impact Goal</span>
                <span className="text-lg font-bold text-emerald-600">{stats.peopleFed}/1000 people</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-emerald-400 to-green-400 h-4 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((stats.peopleFed / 1000) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileStats;