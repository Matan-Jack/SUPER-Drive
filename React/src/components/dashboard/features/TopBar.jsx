import React from 'react';
import '../dashboard_style/TopBar.css';

const TopBar = () => {
  const handleSignOut = () => {
    // Remove the token from local storage
    localStorage.removeItem('token');
    // Navigate to the main page and force a reload to clear all state
    window.location.href = '/';
  };

  return (
    <div className="top-bar">
      <div className="logo">Drive</div>
      <div className="search-bar">
        <input type="text" placeholder="Search" />
      </div>
      <button className="sign-out" onClick={handleSignOut}>Sign Out</button>
    </div>
  );
};

export default TopBar;
