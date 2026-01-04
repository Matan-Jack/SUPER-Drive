import React from 'react';
import TopBar from './TopBar';
import SideBar from './SideBar';
import './dashboard_style/DashboardLayout.css';

const DashboardLayout = ({ children, user }) => {
  return (
    <div className="dashboard-layout">
      <TopBar />
      <div className="content-area">
        <SideBar user={user} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
