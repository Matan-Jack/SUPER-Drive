import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from "jwt-decode";

import { styles } from '../../styles/MainPageStyles';
import { colors } from '../../styles/colors';
import FabMenu from '../../components/FabMenu';

const API_URL = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://10.0.2.2:3000';

export default function MainPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // State
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentFolder, setCurrentFolder] = useState({ id: null, name: 'Root', isShared: false });

  // --- Initial Load ---
  useEffect(() => {
    const getToken = async () => {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        setToken(storedToken);
      } else {
        router.replace('/LoginPage');
      }
    };
    getToken();
  }, []);

  // --- Actions ---

  const uploadFileToBackend = async (payload) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/files`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        Alert.alert("Success", "Item created successfully");
        // Refresh current view if needed
      } else {
        Alert.alert("Error", "Operation failed");
      }
    } catch (e) {
      Alert.alert("Error", "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      {/* --- Main Content Area --- */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.textSecondary }}>Files will appear here...</Text>
      </View>

      <FabMenu 
        currentFolder={currentFolder} 
        onAction={uploadFileToBackend} 
      />

    </View>
  );
}
