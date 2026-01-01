import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MainPage.css';

const MainPage = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    // Added className="main-container" and removed inline styles
    <div className="main-container">
      <h1 id="wecome-header">Welcome to Super Drive</h1>
      <p className="subtitle">Please log in to continue to your dashboard.</p>
      
      {/* Kept your primary-btn class */}
      <button id="login-btn" className="primary-btn" onClick={handleLoginClick}>
        Login
      </button>
    </div>
  );
};

export default MainPage;
