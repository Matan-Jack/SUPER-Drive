import React from 'react';
import './dashboard_style/SideBar.css';

const SideBar = ({ user, onNewFile }) => {
  return (
    <div className="side-bar">
      <div className="user-info-sidebar">
        <div className="user-avatar-sidebar">{user.name.charAt(0).toUpperCase()}</div>
        <span>Hello, {user.name}</span>
      </div>
      <button className="new-button">
        <span className="plus-icon">+</span> New
      </button>
      <button className="new-button" onClick={onNewFile}>
        <span className="plus-icon">🛠️</span> Dev: new file
      </button>
      <nav className="navigation">
        <ul>
          <li><a href="#my-drive">My Drive</a></li>
          <li><a href="#recent">Recent</a></li>
          <li><a href="#trash">Trash</a></li>
        </ul>
      </nav>
    </div>
  );
};

export default SideBar;
