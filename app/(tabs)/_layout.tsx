import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { colors } from '@/constants/colors';
import { useBreakpoint } from '@/hooks/use-breakpoint';

const tabs = [
  { name: 'index', title: 'Inicio', icon: 'home-outline' as const, activeIcon: 'home' as const },
  { name: 'products', title: 'Productos', icon: 'leaf-outline' as const, activeIcon: 'leaf' as const },
  { name: 'suppliers', title: 'Proveedores', icon: 'storefront-outline' as const, activeIcon: 'storefront' as const },
  { name: 'people', title: 'Personas', icon: 'people-outline' as const, activeIcon: 'people' as const },
  { name: 'reports', title: 'Reportes', icon: 'document-text-outline' as const, activeIcon: 'document-text' as const },
];

export default function TabsLayout() {
  const { isDesktop } = useBreakpoint();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
        tabBarStyle: (isDesktop || Platform.OS === 'web') ? { display: 'none' } : undefined,
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons
                name={focused ? tab.activeIcon : tab.icon}
                size={size}
                color={typeof color === 'string' ? color : colors.textMuted}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
