import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import TopBar from './TopBar';
import SideBar from './SideBar';
import Breadcrumbs from './Breadcrumbs';
import '../dashboard_style/DashboardLayout.css';

const DashboardLayout = ({ children }) => {
  const { user, navigateBreadcrumb, path, navigateRoot, viewTitle, loadFavorites, loadRecent, loadShared, refreshView } = useDashboard();

  const handleNavigateRoot = () => {
    if (viewTitle === "Favorites") {
      loadFavorites();
    } else if (viewTitle === "Recent Files") {
      loadRecent();
    } else if (viewTitle === "Shared with me") {
      loadShared();
    } else if (viewTitle && viewTitle.startsWith("Results for")) {
      refreshView();
    } else {
      navigateRoot();
    }
  };

  return (
    <div className="dashboard-layout">
      <TopBar />
      <div className="content-area">
        <SideBar user={user} />
        <main className="main-content">
          <Breadcrumbs 
            path={path} 
            onNavigate={navigateBreadcrumb}
            onNavigateRoot={handleNavigateRoot}
            viewTitle={viewTitle}
          />
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;