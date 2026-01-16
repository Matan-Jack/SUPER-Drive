import React, { useState, useMemo } from 'react';
import {
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  View,
  Image,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getLoginStyles } from '../styles/LoginPage.styles';
import { API_BASE } from '@/config/api';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => getLoginStyles(colors), [colors]);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        Alert.alert('Error', 'Invalid username or password');
        return;
      }

      const data = await response.json();

      if (!data.token) {
        Alert.alert('Error', 'Invalid server response');
        return;
      }

      await AsyncStorage.setItem('token', data.token);
      router.replace('/(tabs)/MainPage');
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server');
    }
  };

  const handleRegister = () => {
    router.replace('/RegisterPage'); 
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ThemeToggle />
      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              contentContainerStyle={[
                styles.container,
                { backgroundColor: 'transparent' },
              ]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Image
                source={require('../assets/images/logo-light.png')}
                style={styles.logo}
              />

              <ThemedText type="title" style={[styles.title, { color: colors.textTitle }]}>
                Login
              </ThemedText>

              <ThemedText style={[styles.label, { color: colors.textLabel }]}>Username</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Enter username"
                placeholderTextColor={colors.placeholder}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <ThemedText style={[styles.label, { color: colors.textLabel }]}>Password</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor={colors.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <ThemedText style={styles.buttonText}>Login</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.linkButton}
                onPress={handleRegister}
              >
                <ThemedText type="link" style={{ color: colors.textLink }}>
                  Don't have an account? Register here
                </ThemedText>
              </TouchableOpacity>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}
