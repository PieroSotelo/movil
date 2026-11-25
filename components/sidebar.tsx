import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { usePathname, router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { APP_NAME, APP_ROUTES, APP_SUFFIX } from '@/constants/config';

const menuItems = [
  { name: 'Inicio', route: '/', icon: 'home-outline' as const },
  { name: 'Productos', route: APP_ROUTES.products, icon: 'leaf-outline' as const },
  { name: 'Proveedores', route: APP_ROUTES.suppliers, icon: 'storefront-outline' as const },
  { name: 'Personas', route: APP_ROUTES.people, icon: 'people-outline' as const },
  { name: 'Reportes', route: APP_ROUTES.reports, icon: 'document-text-outline' as const },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <View style={styles.sidebar}>
      <View style={styles.logoContainer}>
        <View style={styles.logoBadge}>
          <Ionicons name="leaf" size={24} color={Colors.primary} />
        </View>
        <Text style={styles.logoText}>{APP_NAME}</Text>
        <Text style={styles.logoSubText}>{APP_SUFFIX}</Text>
      </View>

      <View style={styles.navContainer}>
        {menuItems.map((item) => {
          const isActive = pathname === item.route;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => router.push(item.route as '/')}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              accessibilityState={{ selected: isActive }}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={isActive ? Colors.brandGold : Colors.textOnDark}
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
    backgroundColor: Colors.primary,
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoBadge: {
    backgroundColor: Colors.brandGold,
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  logoText: {
    color: Colors.textOnDark,
    fontSize: 18,
    fontWeight: '700',
  },
  logoSubText: {
    color: Colors.textGreenMuted,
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
    backgroundColor: Colors.brandGoldTint,
  },
  navText: {
    color: Colors.textOnDark,
    fontSize: 15,
    fontWeight: '600',
  },
  navTextActive: {
    color: Colors.brandGold,
    fontWeight: '700',
  },
});
