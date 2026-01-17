import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { DashboardProvider } from '@/context/DashboardContext';
import Dashboard from '@/components/dashboard/Dashboard';
import { useTheme } from '@/context/ThemeContext';
import { checkAuth } from '../../services/auth';

export default function SharedPage() {
  const { colors } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const authenticate = async () => {
      const userData = await checkAuth();
      if (userData) {
        setUser(userData);
      } else {
        router.replace('/LoginPage');
      }
      setLoading(false);
    };
    authenticate();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <DashboardProvider initialUser={user} viewType="shared">
        <Dashboard />
      </DashboardProvider>
    </View>
  );
}
