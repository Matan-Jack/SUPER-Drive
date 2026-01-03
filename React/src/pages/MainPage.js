import React, { useState, useEffect } from 'react';
import WelcomeView from '../components/WelcomeView';
import { checkAuth } from "../services/auth";
import { getUserById } from "../services/userService";

// UI only
const DashboardView = ({ user }) => {
  return (
    <div className="main-container">
      <h1>My Files</h1>
      <p>Hello {user.name}</p>
    </div>
  );
};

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
      } catch (err) {
        setIsAuthenticated(false);
        setUser(null);
      } finally {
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

  return <WelcomeView />;
};

export default MainPage;
