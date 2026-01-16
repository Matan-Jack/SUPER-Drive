import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <Stack initialRouteName="LoginPage">
        <Stack.Screen name="LoginPage" options={{ headerShown: false }} />
        <Stack.Screen name="RegisterPage" options={{ headerShown: false }} />
        <Stack.Screen name="NotFoundPage" options={{ headerShown: false }} />
        <Stack.Screen name="MainPage" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
