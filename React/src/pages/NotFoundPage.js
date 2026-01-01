import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/NotFoundPage.css'; // Make sure to import the CSS

const NotFoundPage = () => {
  const navigate = useNavigate();
  
  const goHome = () => {
    navigate('/');
  }

  return (
    <div className="not-found-container">
      <div className="content-wrapper">
        <h1 className="error-code">404</h1>
        <p className="error-message">We couldn't find the page you were looking for.</p>
        <button className="google-blue-btn" onClick={goHome}>
          Go to Drive
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;