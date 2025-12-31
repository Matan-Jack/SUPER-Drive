import React from 'react';
import { useNavigate } from 'react-router-dom';

const MainPage = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    // This tells React to change the URL to /login
    navigate('/login');
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>Welcome to My App</h1>
      <p>Please log in to continue.</p>
      
      <button onClick={handleLoginClick} style={{ padding: '10px 20px', fontSize: '16px' }}>
        Go to Login
      </button>
    </div>
  );
};

export default MainPage;