import React, { useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import '../dashboard_style/TopBar.css';
import logoLight from '../../../logo-light.png'; 
import logoDark from '../../../logo-dark.png'; 
import SearchBar from './SearchBar';
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../context/ThemeContext";

const TopBar = () => {
  const { navigateRoot, performSearch } = useDashboard();
  const { theme } = useTheme();
  const { resetTheme } = useTheme();

  // Preload images to prevent flickering when switching themes
  useEffect(() => {
    const img1 = new Image();
    img1.src = logoLight;
    const img2 = new Image();
    img2.src = logoDark;
  }, []);

  const handleSignOut = () => {
    // Remove the token from local storage
    localStorage.removeItem('token');
    // Navigate to the main page and force a reload to clear all state
    resetTheme();
    window.location.href = '/';

  };
  const logoSrc = theme === "dark" ? logoDark : logoLight;
  return (
    <div className="top-bar">
      <div className="logo" onClick={() => navigateRoot('drive')} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img src={logoSrc} alt="Logo" style={{ maxHeight: '35px', objectFit: 'contain' }} />
        <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>SUPER Drive</span>
      </div>
      <SearchBar onSearch={performSearch} />
      <ThemeToggle />
      <button className="sign-out" onClick={handleSignOut}>Sign Out</button>
    </div>
  );
};

export default TopBar;