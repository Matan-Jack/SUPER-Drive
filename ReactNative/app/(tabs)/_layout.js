import { Tabs } from 'expo-router';
import React from 'react';
import { DeviceEventEmitter } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/context/ThemeContext';

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
      }}>

      <Tabs.Screen
        name="MainPage"
        options={{
          title: 'My Drive',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="folder" color={color} />,
        }}
        listeners={{
          tabPress: () => {
            DeviceEventEmitter.emit('resetDashboard');
          },
        }}
      />
      <Tabs.Screen
        name="Favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="star" color={color} />,
        }}
        listeners={{
          tabPress: () => {
            DeviceEventEmitter.emit('resetDashboard');
          },
        }}
      />
      <Tabs.Screen
        name="Shared"
        options={{
          title: 'Shared With Me',
          tabBarIcon: ({ color }) => <Ionicons  size={28} name="people" color={color} />,
        }}
        listeners={{
          tabPress: () => {
            DeviceEventEmitter.emit('resetDashboard');
          },
        }}
      />
    </Tabs>
  );
}
