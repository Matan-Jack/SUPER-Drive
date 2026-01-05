import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import TopBar from './TopBar';
import SideBar from './SideBar';
import Breadcrumbs from './Breadcrumbs';
import '../dashboard_style/DashboardLayout.css';

const DashboardLayout = ({ children }) => {
  const { user, navigationState, navigateToPathIndex, navigateToRoot } = useDashboard();
  return (
    <div className="dashboard-layout">
      <TopBar />
      <div className="content-area">
        <SideBar user={user} />
        <main className="main-content">
          <Breadcrumbs 
            root={navigationState.root}
            path={navigationState.path} 
            onNavigateToPath={navigateToPathIndex} 
            onNavigateToRoot={navigateToRoot} 
          />
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
