import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';

import HomeScreen from './screens/HomeScreen';
import PeopleScreen from './screens/PeopleScreen';
import ProductsScreen from './screens/ProductsScreen';
import SuppliersScreen from './screens/SuppliersScreen';
import { Theme } from './constants/theme';
import { useBreakpoint } from './hooks/use-breakpoint';

const Tab = createBottomTabNavigator();

function MainNavigator() {
  const { isDesktop } = useBreakpoint();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Theme.colors.primary,
        tabBarInactiveTintColor: Theme.colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: isDesktop 
          ? { display: 'none' } 
          : { backgroundColor: Theme.colors.surface, borderTopColor: Theme.colors.border, borderTopLeftRadius: 22, borderTopRightRadius: 22, height: 68, paddingBottom: 9, paddingTop: 7 },
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} /> }} />
      <Tab.Screen name="Productos" component={ProductsScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="leaf-outline" color={color} size={size} /> }} />
      <Tab.Screen name="Proveedores" component={SuppliersScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="storefront-outline" color={color} size={size} /> }} />
      <Tab.Screen name="Personas" component={PeopleScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <MainNavigator />
    </NavigationContainer>
  );
}
