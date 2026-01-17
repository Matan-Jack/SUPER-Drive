import React from 'react';
import { View } from 'react-native';
import { DashboardProvider } from '../context/DashboardContext';
import Dashboard from '../components/dashboard/Dashboard';
import { useTheme } from '../context/ThemeContext';

export default function MainPage() {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <DashboardProvider>
        <Dashboard />
      </DashboardProvider>
    </View>
  );
}
