import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../context/ThemeContext';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack initialRouteName="LoginPage">
          <Stack.Screen name="WelcomePage" options={{ headerShown: false }} />
          <Stack.Screen name="LoginPage" options={{ headerShown: false }} />
          <Stack.Screen name="RegisterPage" options={{ headerShown: false }} />
          <Stack.Screen name="NotFoundPage" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
