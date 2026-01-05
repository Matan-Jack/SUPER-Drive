import React from 'react';
import '../dashboard_style/TopBar.css';

const TopBar = () => {
  return (
    <div className="top-bar">
      <div className="logo">Drive</div>
      <div className="search-bar">
        <input type="text" placeholder="Search" />
      </div>
      <button className="sign-out">Sign Out</button>
    </div>
  );
};

export default TopBar;
