import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Colors } from '@/constants/colors';

const tabs = [
  { name: 'index', title: 'Inicio', icon: 'home-outline' as const, activeIcon: 'home' as const },
  { name: 'people', title: 'Personas', icon: 'people-outline' as const, activeIcon: 'people' as const },
  { name: 'products', title: 'Productos', icon: 'leaf-outline' as const, activeIcon: 'leaf' as const },
  { name: 'suppliers', title: 'Proveedores', icon: 'storefront-outline' as const, activeIcon: 'storefront' as const },
];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: Colors.primary, tabBarInactiveTintColor: Colors.textMuted, headerShown: false }}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? tab.activeIcon : tab.icon} size={size} color={typeof color === 'string' ? color : Colors.textMuted} />,
          }}
        />
      ))}
    </Tabs>
  );
}
