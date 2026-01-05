import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import '../dashboard_style/TopBar.css';
import logo from '../../../logo.png'; 
const TopBar = () => {
  const { navigateToRoot } = useDashboard();
  const handleSignOut = () => {
    // Remove the token from local storage
    localStorage.removeItem('token');
    // Navigate to the main page and force a reload to clear all state
    window.location.href = '/';
  };

  return (
    <div className="top-bar">
      <div className="logo" onClick={() => navigateToRoot('drive')} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img src={logo} alt="Logo" style={{ maxHeight: '35px', objectFit: 'contain' }} />
        <span style={{ color: '#1a73e8', fontWeight: 'bold' }}>SUPER Drive</span>
      </div>
      <div className="search-bar">
        <input type="text" placeholder="Search" />
      </div>
      <button className="sign-out" onClick={handleSignOut}>Sign Out</button>
    </div>
  );
};

export default TopBar;
