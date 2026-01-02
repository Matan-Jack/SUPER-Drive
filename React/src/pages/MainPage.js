import React, { useState, useEffect } from 'react';
import WelcomeView from '../components/WelcomeView'; // Import the new component

// Placeholder for the "Logged In" view (You can extract this later too)
const DashboardView = () => {
  return (
    <div className="main-container">
      <h1>My Files</h1>
      <p>User is logged in - Dashboard content goes here.</p>
    </div>
  );
};

const MainPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = async () => {
    // Simulating a check
    const userIsLoggedIn = false; // Change to true to test the DashboardView
    
    setIsAuthenticated(userIsLoggedIn);
    setIsLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    return <DashboardView />;
  }

  return <WelcomeView />;
};

export default MainPage;
