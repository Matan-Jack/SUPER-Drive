import React, { useState, useEffect } from 'react';
import WelcomeView from '../components/WelcomeView';
import { checkAuth } from "../services/auth";

// Placeholder for the "Logged In" view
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

  useEffect(() => {
    async function verifyAuth() {
      try {
        await checkAuth();     
        setIsAuthenticated(true);       
      } catch (err) {
        setIsAuthenticated(false);      
      } finally {
        setIsLoading(false);             
      }
    }

    verifyAuth();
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
