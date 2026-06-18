/**
 * Root layout (criterion 8: navigation; criterion 12: error boundary).
 *
 * Responsibilities:
 *  - mount global providers (gesture handler, safe area),
 *  - restore the auth session on launch and gate the route groups so a
 *    logged-out user can never reach the app (extended criterion B),
 *  - wrap everything in an ErrorBoundary.
 */
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingView } from '@/components/LoadingView';
import { useAuthStore } from '@/store/authStore';
import { setupAndroidChannel } from '@/services/notifications';
import { colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { user, initializing, init } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // One-time setup: restore session + create the Android notification channel.
  useEffect(() => {
    init();
    setupAndroidChannel();
  }, [init]);

  // Redirect based on auth state once we know it (protected routes).
  useEffect(() => {
    if (initializing) return;
    SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === '(auth)';
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, initializing, segments, router]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <StatusBar style="light" />
          {initializing ? (
            <LoadingView message="Starting ZenTask…" />
          ) : (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="task/[id]" options={{ headerShown: true, title: 'Task', headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.textPrimary }} />
              <Stack.Screen
                name="modal/add-task"
                options={{ presentation: 'modal', headerShown: true, title: 'New task', headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.textPrimary }}
              />
            </Stack>
          )}
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
