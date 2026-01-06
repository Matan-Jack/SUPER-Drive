import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import TopBar from './TopBar';
import SideBar from './SideBar';
import Breadcrumbs from './Breadcrumbs';
import '../dashboard_style/DashboardLayout.css';

const DashboardLayout = ({ children }) => {
  const { user, navigateBreadcrumb, path, navigateRoot } = useDashboard();

  return (
    <div className="dashboard-layout">
      <TopBar />
      <div className="content-area">
        <SideBar user={user} />
        <main className="main-content">
          <Breadcrumbs 
            path={path} 
            onNavigate={navigateBreadcrumb}
            onNavigateRoot={navigateRoot}
          />
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;