import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { usePathname, router } from 'expo-router';

const menuItems = [
  { name: 'Inicio', route: '/', icon: 'home-outline' as const },
  { name: 'Productos', route: '/products', icon: 'leaf-outline' as const },
  { name: 'Proveedores', route: '/suppliers', icon: 'storefront-outline' as const },
  { name: 'Personas', route: '/people', icon: 'people-outline' as const },
  { name: 'Reportes', route: '/reportes', icon: 'document-text-outline' as const },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <View style={styles.sidebar}>
      <View style={styles.logoContainer}>
        <View style={styles.logoBadge}>
          <Ionicons name="leaf" size={24} color="#0F3D2E" />
        </View>
        <Text style={styles.logoText}>Los Queens Agro</Text>
        <Text style={styles.logoSubText}>S.A.C.</Text>
      </View>
      
      <View style={styles.navContainer}>
        {menuItems.map(item => {
          const isActive = pathname === item.route;
          return (
            <TouchableOpacity 
              key={item.name} 
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => router.push(item.route as '/')}
            >
              <Ionicons 
                name={item.icon} 
                size={22} 
                color={isActive ? '#C9A227' : '#FFFFFF'} 
              />
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 240,
    backgroundColor: '#0F3D2E',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoBadge: {
    backgroundColor: '#C9A227',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  logoSubText: {
    color: '#A0B3AC',
    fontSize: 12,
    fontWeight: '600',
  },
  navContainer: {
    flex: 1,
    gap: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 16,
  },
  navItemActive: {
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
  },
  navText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  navTextActive: {
    color: '#C9A227',
    fontWeight: '700',
  },
});
