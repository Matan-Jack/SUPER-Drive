import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MainPage.css'; // We import the styles here since this component uses them
import ThemeToggle from './dashboard/features/ThemeToggle';
import { useTheme } from './dashboard/context/ThemeContext';
import logoLight from '../logo-light.png';
import logoDark from '../logo-dark.png';

const WelcomeView = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const handleLoginClick = () => {
    navigate('/login');
  };

  // Preload images to prevent flickering when switching themes
  useEffect(() => {
    const img1 = new Image();
    img1.src = logoLight;
    const img2 = new Image();
    img2.src = logoDark;
  }, []);

  const logoSrc = theme === 'dark' ? logoDark : logoLight;

  return (
    <div className="main-container">
      <div style={{ position: "absolute", top: "20px", right: "20px" }}>
        <ThemeToggle />
      </div>
      <img 
        src={logoSrc} 
        alt="Super Drive Logo" 
        style={{ width: '170px', marginBottom: '20px' }} 
      />
      <h1 id="welcome-header">Welcome to <strong>SUPER Drive</strong></h1>
      <p className="subtitle">Please log in to continue to your dashboard.</p>
      
      <button id="login-btn" className="primary-btn" onClick={handleLoginClick}>
        Login
      </button>
    </div>
  );
};

export default WelcomeView;