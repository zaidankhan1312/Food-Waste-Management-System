import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const ProfileContext = createContext();

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get('http://localhost:3000/api/profile', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setProfile(response.data.profile);
        setError(null);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('http://localhost:3000/api/profile', profileData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setProfile(response.data.profile);
        return { success: true, data: response.data };
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: error.response?.data?.message || 'Update failed' };
    }
  };

  const uploadProfileImage = async (imageFile) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('profileImage', imageFile);

      const response = await axios.post('http://localhost:3000/api/profile/upload-image', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        // Update profile with new image
        setProfile(prev => ({
          ...prev,
          profileImage: {
            url: response.data.imageUrl,
            publicId: response.data.publicId
          }
        }));
        return { success: true, imageUrl: response.data.imageUrl };
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      return { success: false, error: error.response?.data?.message || 'Upload failed' };
    }
  };

  const deleteProfileImage = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete('http://localhost:3000/api/profile/delete-image', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setProfile(prev => ({
          ...prev,
          profileImage: { url: '', publicId: '' }
        }));
        return { success: true };
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      return { success: false, error: error.response?.data?.message || 'Delete failed' };
    }
  };

  const getUserStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/profile/stats', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        return response.data.stats;
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      return null;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const value = {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    uploadProfileImage,
    deleteProfileImage,
    getUserStats
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};