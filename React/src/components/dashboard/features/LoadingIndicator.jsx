import React from 'react';
import '../dashboard_style/LoadingIndicator.css';

const LoadingIndicator = () => {
  return (
    <div className="loading-overlay">
      <div className="loading-spinner"></div>
    </div>
  );
};

export default LoadingIndicator;
