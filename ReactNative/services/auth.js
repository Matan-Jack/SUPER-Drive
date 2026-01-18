import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '../config/api.js';

export const checkAuth = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) return null;

    const response = await fetch(`${API_BASE}/api/auth/check`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      const data = await response.json();
      return data.user;
    }
    return null;
  } catch (error) {
    console.error("Auth check failed", error);
    return null;
  }
};
