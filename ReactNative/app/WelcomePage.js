import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import { getWelcomeStyles } from '../styles/WelcomePageStyles';

export default function WelcomePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme, colors } = useTheme();
  const styles = useMemo(() => getWelcomeStyles(colors), [colors]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ThemeToggle />
      
      <View style={styles.content}>
        {/* Logo with Theme Support */}
        <View style={styles.logoContainer}>
           <Image
              source={require('../assets/images/logo-dark.png')}
              style={[styles.logo, { opacity: theme === 'dark' ? 1 : 0, position: 'absolute' }]}
            />
            <Image
              source={require('../assets/images/logo-light.png')}
              style={[styles.logo, { opacity: theme === 'light' ? 1 : 0 }]}
            />
        </View>

        <Text style={styles.title}>Welcome to SUPER Drive</Text>
        <Text style={styles.subtitle}>Secure cloud storage for all your files.</Text>

        <View style={styles.buttonContainer}>
          {/* Sign In Button */}
          <TouchableOpacity 
            style={[styles.button, styles.loginButton]} 
            onPress={() => router.push('/LoginPage')}
          >
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>

          {/* Register Button */}
          <TouchableOpacity 
            style={[styles.button, styles.registerButton]} 
            onPress={() => router.push('/RegisterPage')}
          >
            <Text style={styles.registerButtonText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
