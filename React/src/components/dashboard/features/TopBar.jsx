import React, { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { getToken } from '../../../services/auth';
import '../dashboard_style/TopBar.css';
import logoLight from '../../../logo-light.png'; 
import logoDark from '../../../logo-dark.png'; 
import SearchBar from './SearchBar';
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../context/ThemeContext";

const TopBar = () => {
  const { navigateRoot, performSearch, user } = useDashboard();
  const { theme } = useTheme();
  const { resetTheme } = useTheme();
  const [pfpImage, setPfpImage] = useState(null);

  // Preload images to prevent flickering when switching themes
  useEffect(() => {
    const img1 = new Image();
    img1.src = logoLight;
    const img2 = new Image();
    img2.src = logoDark;
  }, []);

  // Fetch Profile Picture
  useEffect(() => {
    let objectUrl = null;

    const fetchPfp = async () => {
      if (user?.id) {
        try {
          const token = getToken();
          if (!token) {
            setPfpImage(null);
            return;
          }

          const response = await fetch(`/api/users/${user.id}/image`, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            setPfpImage(null);
            return;
          }

          const imageBlob = await response.blob();
          objectUrl = URL.createObjectURL(imageBlob);
          setPfpImage(objectUrl);

        } catch (error) {
          console.error('Error fetching profile picture:', error);
          setPfpImage(null);
        }
      } else {
        setPfpImage(null);
      }
    };

    fetchPfp();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [user?.id]);

  const handleSignOut = () => {
    // Remove the token from local storage
    localStorage.removeItem('token');
    // Navigate to the main page and force a reload to clear all state
    resetTheme();
    window.location.href = '/login';

  };
  const logoSrc = theme === "dark" ? logoDark : logoLight;
  return (
    <div className="top-bar">
      <div className="logo" onClick={() => navigateRoot('drive')} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img src={logoSrc} alt="Logo" style={{ maxHeight: '35px', objectFit: 'contain' }} />
        <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>SUPER Drive</span>
      </div>
      <SearchBar onSearch={performSearch} />
      
      {/* User Info Section */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '15px' }}>
          <div style={{ 
            width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', 
            backgroundColor: 'var(--color-primary)', color: 'white', display: 'flex', 
            alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' 
          }}>
            {pfpImage ? (
              <img src={pfpImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user.name?.charAt(0).toUpperCase()
            )}
          </div>
          <span style={{ fontWeight: '500', color: 'var(--color-text-primary)' }}>Hello, {user.name}</span>
        </div>
      )}

      <ThemeToggle />
      <button className="sign-out" onClick={handleSignOut}>Sign Out</button>
    </div>
  );
};

export default TopBar;