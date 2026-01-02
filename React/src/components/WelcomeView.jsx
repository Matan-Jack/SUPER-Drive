import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MainPage.css'; // We import the styles here since this component uses them

const WelcomeView = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <div className="main-container">
      <h1 id="wecome-header">Welcome to Super Drive</h1>
      <p className="subtitle">Please log in to continue to your dashboard.</p>
      
      <button id="login-btn" className="primary-btn" onClick={handleLoginClick}>
        Login
      </button>
    </div>
  );
};

export default WelcomeView;