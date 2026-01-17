import { Tabs } from 'expo-router';
import React from 'react';
import { DeviceEventEmitter } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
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
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="folder.fill" color={color} />,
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
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="star.fill" color={color} />,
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
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.2.fill" color={color} />,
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
