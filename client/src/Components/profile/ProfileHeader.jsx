import React, { useState, useRef } from 'react';
import { FiCamera, FiEdit2, FiX, FiMapPin, FiPhone, FiGlobe, FiMail } from 'react-icons/fi';
import { useProfile } from '../../context/ProfileContext';

const ProfileHeader = ({ profile, user }) => {
  const { uploadProfileImage, deleteProfileImage } = useProfile();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    const result = await uploadProfileImage(file);
    setUploading(false);

    if (result.success) {
      alert('Profile picture updated successfully!');
    } else {
      alert(result.error || 'Failed to upload image');
    }
  };

  const handleDeleteImage = async () => {
    if (window.confirm('Are you sure you want to remove your profile picture?')) {
      const result = await deleteProfileImage();
      if (result.success) {
        alert('Profile picture removed successfully!');
      } else {
        alert(result.error || 'Failed to delete image');
      }
    }
  };

  const getUserRoleBadge = () => {
    if (!user?.role) return '';
    
    const roleColors = {
      donor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20 backdrop-blur-sm',
      ngo: 'bg-blue-500/15 text-blue-300 border-blue-500/20 backdrop-blur-sm',
      admin: 'bg-purple-500/15 text-purple-300 border-purple-500/20 backdrop-blur-sm'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${roleColors[user.role] || 'bg-gray-500/15 text-gray-300 border-gray-500/20 backdrop-blur-sm'}`}>
        {user.role.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="relative rounded-2xl shadow-2xl p-6 md:p-8 mb-8 overflow-hidden">
      {/* Glassmorphism Background - More blur */}
      <div className="absolute inset-0 bg-white/3 backdrop-blur-2xl border border-white/5 rounded-2xl"></div>
      
      {/* Glow Effects - More subtle */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/3 rounded-full -translate-x-32 -translate-y-32 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-teal-500/3 rounded-full translate-x-24 translate-y-24 blur-3xl"></div>
      
      {/* Border Glow - More subtle */}
      <div className="absolute inset-0 border border-emerald-500/10 rounded-2xl pointer-events-none"></div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
          {/* Profile Image */}
          <div className="relative group">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border border-white/20 shadow-2xl overflow-hidden bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-lg">
              {profile?.profileImage?.url ? (
                <img
                  src={profile.profileImage.url}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center backdrop-blur-sm">
                  <span className="text-3xl md:text-4xl font-bold text-white">
                    {profile?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                  </span>
                </div>
              )}
            </div>
            
            {/* Image Border Glow - More subtle */}
            <div className="absolute inset-0 rounded-full border border-emerald-400/20 pointer-events-none"></div>
            
            {/* Upload/Edit Overlay */}
            <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-2 bg-white/15 backdrop-blur-md rounded-full hover:bg-white/25 transition-all transform hover:scale-110 border border-white/20"
                title="Upload photo"
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <FiCamera className="text-white text-lg" />
                )}
              </button>
              
              {profile?.profileImage?.url && (
                <button
                  onClick={handleDeleteImage}
                  className="p-2 bg-white/15 backdrop-blur-md rounded-full hover:bg-red-500/25 transition-all transform hover:scale-110 border border-white/20"
                  title="Remove photo"
                >
                  <FiX className="text-white text-lg" />
                </button>
              )}
            </div>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            
            {/* Floating Badge */}
            <div 
              className="absolute -bottom-2 -right-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 backdrop-blur-md text-white rounded-full px-3 py-1 text-xs font-semibold border border-white/15 shadow-lg"
              style={{
                animation: 'floatUp 3s ease-in-out infinite',
              }}
            >
              Active
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left">
            <div className="mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-center md:justify-start gap-3 mb-4">
                <h1 className="text-2xl md:text-3xl font-bold text-white gradient-text">
                  {profile?.fullName || user?.username || 'User'}
                </h1>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  {getUserRoleBadge()}
                  {user?.status === 'pending' && (
                    <span className="px-3 py-1 bg-yellow-500/15 text-yellow-300 rounded-full text-xs font-medium border border-yellow-500/20 backdrop-blur-sm">
                      PENDING
                    </span>
                  )}
                  {user?.status === 'approved' && (
                    <span className="px-3 py-1 bg-emerald-500/15 text-emerald-300 rounded-full text-xs font-medium border border-emerald-500/20 backdrop-blur-sm">
                      VERIFIED
                    </span>
                  )}
                </div>
              </div>
              
              {/* Organization & Email */}
              <div className="space-y-2 mb-4">
                {user?.organizationName && (
                  <p className="text-white/75 text-base md:text-lg flex items-center gap-2 justify-center md:justify-start">
                    <span className="text-emerald-300/80">🏢</span>
                    <span>{user.organizationName}</span>
                  </p>
                )}
                
                <p className="text-white/65 flex items-center gap-2 justify-center md:justify-start">
                  <FiMail className="text-emerald-300/80" />
                  <span>{user?.email}</span>
                </p>
              </div>
            </div>

            {/* Bio */}
            <div className="mb-6">
              <p className="text-white/75 text-base md:text-lg max-w-2xl bg-white/3 backdrop-blur-lg rounded-xl p-4 border border-white/5">
                {profile?.bio || 'No bio yet. Tell us about yourself!'}
              </p>
            </div>

            {/* Contact Info */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-6">
              {profile?.location && (
                <div className="flex items-center gap-2 text-white/65 bg-white/3 backdrop-blur-lg px-3 py-2 rounded-lg border border-white/5">
                  <FiMapPin className="text-emerald-300/80" />
                  <span>{profile.location}</span>
                </div>
              )}
              
              {profile?.phoneNumber && (
                <div className="flex items-center gap-2 text-white/65 bg-white/3 backdrop-blur-lg px-3 py-2 rounded-lg border border-white/5">
                  <FiPhone className="text-emerald-300/80" />
                  <span>{profile.phoneNumber}</span>
                </div>
              )}
              
              {profile?.website && (
                <div className="flex items-center gap-2 text-white/65 bg-white/3 backdrop-blur-lg px-3 py-2 rounded-lg border border-white/5">
                  <FiGlobe className="text-emerald-300/80" />
                  <a 
                    href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-300/80 transition-colors"
                  >
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
            </div>

            {/* Stats Preview */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              {[
                { label: 'Donations', value: profile?.stats?.totalDonations || 0, icon: '📦' },
                { label: 'Food Saved', value: `${profile?.stats?.totalFoodSaved || 0} kg`, icon: '🌿' },
                { label: 'People Fed', value: profile?.stats?.peopleFed || 0, icon: '👥' }
              ].map((stat, index) => (
                <div 
                  key={index}
                  className="bg-white/3 backdrop-blur-lg px-4 py-3 rounded-xl border border-white/5 hover:border-emerald-500/20 transition-all duration-300 hover:scale-105"
                  style={{
                    animation: `floatUp 3s ease-in-out infinite`,
                    animationDelay: `${index * 0.3}s`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg opacity-80">{stat.icon}</span>
                    <div className="text-white/65 text-xs">{stat.label}</div>
                  </div>
                  <div className="text-white text-xl md:text-2xl font-bold gradient-text">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;