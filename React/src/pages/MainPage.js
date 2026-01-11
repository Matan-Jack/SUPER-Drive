import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import WelcomeView from '../components/WelcomeView';
import { checkAuth } from "../services/auth";
import { getUserById } from "../services/userService";
import DashboardView from './DashboardView';
import '../styles/MainPage.css';


const MainPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function verifyAuth() {
      try {
        // 1. JWT verification
        const authData = await checkAuth();
        const userId = authData.user.userId;

        // 2. Fetch full user object
        const fullUser = await getUserById(userId);

        setUser(fullUser);
        setIsAuthenticated(true);
        setIsLoading(false);
      } catch (err) {
        setIsAuthenticated(false);
        setUser(null);
        setIsLoading(false);
      }
    }

    verifyAuth();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated && user) {
    return <DashboardView user={user} />;
  }

  return <Navigate to="/login" replace />;
};

export default MainPage;
