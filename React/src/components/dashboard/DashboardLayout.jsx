import React from 'react';
import TopBar from './TopBar';
import SideBar from './SideBar';
import './dashboard_style/DashboardLayout.css';

const DashboardLayout = ({ children, user, onNewFile }) => {
  return (
    <div className="dashboard-layout">
      <TopBar />
      <div className="content-area">
        <SideBar user={user} onNewFile={onNewFile} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
