import React, { useState } from 'react';
import { FiSave, FiUser, FiMapPin, FiPhone, FiGlobe } from 'react-icons/fi';
import { useProfile } from '../../context/ProfileContext';

const ProfileForm = ({ profile }) => {
  const { updateProfile } = useProfile();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || '',
    bio: profile?.bio || '',
    phoneNumber: profile?.phoneNumber || '',
    location: profile?.location || '',
    website: profile?.website || '',
    socialLinks: profile?.socialLinks || {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: ''
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNestedChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await updateProfile(formData);
    setLoading(false);
    
    if (result.success) {
      alert('Profile updated successfully!');
    } else {
      alert(result.error || 'Failed to update profile');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="relative rounded-xl p-6 overflow-hidden">
          {/* Glassmorphism Background with subtle color */}
          <div className="absolute inset-0 bg-emerald-500/5 backdrop-blur-xl border border-emerald-500/10 rounded-xl"></div>
          
          {/* Subtle glow */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/3 rounded-full -translate-x-16 -translate-y-16 blur-2xl"></div>
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-green-500/3 rounded-full translate-x-12 translate-y-12 blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-emerald-500/15 backdrop-blur-sm rounded-lg border border-emerald-500/20">
                <FiUser className="text-emerald-300 text-xl" />
              </div>
              <h3 className="text-xl font-bold text-white">Basic Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  placeholder="Tell us about yourself and your mission..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="relative rounded-xl p-6 overflow-hidden">
          {/* Glassmorphism Background with subtle purple color */}
          <div className="absolute inset-0 bg-purple-500/5 backdrop-blur-xl border border-purple-500/10 rounded-xl"></div>
          
          {/* Subtle glow */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-purple-500/3 rounded-full -translate-x-16 -translate-y-16 blur-2xl"></div>
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-pink-500/3 rounded-full translate-x-12 translate-y-12 blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-500/15 backdrop-blur-sm rounded-lg border border-purple-500/20">
                <FiGlobe className="text-purple-300 text-xl" />
              </div>
              <h3 className="text-xl font-bold text-white">Social Links</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Facebook
                </label>
                <input
                  type="url"
                  value={formData.socialLinks.facebook}
                  onChange={(e) => handleNestedChange('socialLinks', 'facebook', e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  placeholder="https://facebook.com/username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Twitter
                </label>
                <input
                  type="url"
                  value={formData.socialLinks.twitter}
                  onChange={(e) => handleNestedChange('socialLinks', 'twitter', e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  placeholder="https://twitter.com/username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Instagram
                </label>
                <input
                  type="url"
                  value={formData.socialLinks.instagram}
                  onChange={(e) => handleNestedChange('socialLinks', 'instagram', e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  placeholder="https://instagram.com/username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={formData.socialLinks.linkedin}
                  onChange={(e) => handleNestedChange('socialLinks', 'linkedin', e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition text-white placeholder:text-white/40"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="relative flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-md text-white font-semibold rounded-lg hover:from-emerald-500/30 hover:to-green-500/30 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed border border-emerald-500/30 hover:border-emerald-500/50"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;