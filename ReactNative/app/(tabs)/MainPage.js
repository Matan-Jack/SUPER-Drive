import React from 'react';
import { ThemedView } from '@/components/themed-view';
import { DashboardProvider } from '@/context/DashboardContext';
import Dashboard from '@/components/dashboard/Dashboard';

export default function MainPage() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <DashboardProvider>
        <Dashboard />
      </DashboardProvider>
    </ThemedView>
  );
}