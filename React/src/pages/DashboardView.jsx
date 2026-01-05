import React from 'react';
import { DashboardProvider } from '../components/dashboard/context/DashboardContext';
import Dashboard from '../components/dashboard/features/Dashboard';

const DashboardView = ({ user }) => {
    return (
        <DashboardProvider user={user}>
            <Dashboard />
        </DashboardProvider>
    );
};

export default DashboardView;