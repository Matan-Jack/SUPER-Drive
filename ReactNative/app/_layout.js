import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../context/ThemeContext';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack initialRouteName="WelcomePage" screenOptions={{ headerShown: false, gestureEnabled: false }}>
          <Stack.Screen name="LoginPage" />
          <Stack.Screen name="RegisterPage" />
          <Stack.Screen name="NotFoundPage" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="WelcomePage" />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
