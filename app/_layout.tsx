import { router, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { AuthProvider, useAuthStore } from '@/store/auth.store';
import { ThemeProvider } from '@/store/theme.store';
import { NotificationService } from '@/services/notification.service';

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
      router.push(destination as any);
    });
    return cleanup;
  }, []);

  // Proteger rutas privadas según la sesión del usuario
  useEffect(() => {
    if (loading || (!fontsLoaded && !fontError)) return;

    const inAuthGroup = segments[0] === 'login';

    if (!user && !inAuthGroup) {
      router.replace('/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, fontsLoaded, fontError, segments]);

  if (loading || (!fontsLoaded && !fontError)) return null;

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
