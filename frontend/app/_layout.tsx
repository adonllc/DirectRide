import { Stack } from 'expo-router';
import { AuthProvider } from '../src/context/AuthContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(rider)" />
        <Stack.Screen name="(driver)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="ride/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="payment-methods" options={{ presentation: 'modal' }} />
        <Stack.Screen name="safety" options={{ presentation: 'modal' }} />
        <Stack.Screen name="help-support" options={{ presentation: 'modal' }} />
        <Stack.Screen name="terms-privacy" options={{ presentation: 'modal' }} />
      </Stack>
    </AuthProvider>
  );
}
