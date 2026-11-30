import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_ROUTES } from '../constants/config';
import { THEME } from '../constants/theme';
import { useAuth } from '../hooks/use-auth';
import { useBreakpoint } from '../hooks/use-breakpoint';

interface TopBarProps {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}

export default function TopBar({ title, subtitle, rightElement }: TopBarProps) {
  const { isDesktop } = useBreakpoint();
  const { signOut } = useAuth();

  if (!isDesktop) return null;

  const handleSignOut = async () => {
    await signOut();
    router.replace(APP_ROUTES.login);
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.rightContainer}>
        {rightElement}
        <Pressable
          onPress={() => void handleSignOut()}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={16} color={THEME.colors.danger} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 24,
    paddingHorizontal: 32,
    backgroundColor: THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderGreen,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: THEME.colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.colors.textGreenMuted,
    marginTop: 4,
    fontWeight: '500',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: THEME.colors.dangerSoft,
    backgroundColor: THEME.colors.dangerSoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  logoutText: {
    color: THEME.colors.danger,
    fontSize: 12,
    fontWeight: '700',
  },
});
