import { Redirect, router, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { AuthProvider, ThemeProvider, useAuthStore } from '@/store';
import { NotificationService } from '@/services/notification.service';
import { getAuthRouteRedirect } from '@/utils/auth-route';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator() {
  const { user, loading } = useAuthStore();
  const segments = useSegments();
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
  });

  // Ocultar splash screen cuando la inicialización de autenticación y fuentes termine
  useEffect(() => {
    if (!loading && (fontsLoaded || fontError)) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loading, fontsLoaded, fontError]);

  // Gestión del ciclo de vida de listeners de notificaciones con limpieza
  useEffect(() => {
    const cleanup = NotificationService.registerNotificationListeners((destination) => {
      router.push(destination);
    });
    return cleanup;
  }, []);

  if (loading || (!fontsLoaded && !fontError)) return null;

  const redirect = getAuthRouteRedirect(Boolean(user), segments[0]);
  if (redirect) return <Redirect href={redirect} />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" options={{ animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
