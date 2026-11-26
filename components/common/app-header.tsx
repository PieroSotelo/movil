/**
 * AppHeader — Cabecera principal de la app.
 *
 * Ubicado en components/common según estándares arquitectónicos.
 * Muestra el logo, nombre de la empresa y avatar de usuario.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/config';
import { Theme } from '../../constants/theme';

export interface AppHeaderProps {
  userName?: string;
}

export function AppHeader({ userName }: AppHeaderProps) {
  const initials = userName
    ? userName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'LQ';

  return (
    <View style={styles.container}>
      {/* Marca */}
      <View style={styles.brandWrapper}>
        <View style={styles.logoMark}>
          <Text style={styles.logoText}>🌿</Text>
        </View>
        <View style={styles.brandText}>
          <Text style={styles.companyName}>Los Queens Agro</Text>
          <Text style={styles.companySuffix}>S.A.C.</Text>
        </View>
      </View>

      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    </View>
  );
}

export default AppHeader;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: BorderRadius['2xl'],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  brandWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.md,
  },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: BorderRadius.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  logoText: {
    fontSize: Theme.typography.fontSizes.xl,
  },
  brandText: {
    gap: 1,
  },
  companyName: {
    color: colors.textOnDark,
    fontSize: Theme.typography.fontSizes.lg,
    fontWeight: Theme.typography.fontWeights.bold,
    letterSpacing: Theme.typography.letterSpacing.tight,
  },
  companySuffix: {
    color: colors.accentLight,
    fontSize: Theme.typography.fontSizes.xs,
    fontWeight: Theme.typography.fontWeights.semibold,
    letterSpacing: Theme.typography.letterSpacing.widest,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.full,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  avatarText: {
    color: colors.primary,
    fontSize: Theme.typography.fontSizes.sm,
    fontWeight: Theme.typography.fontWeights.bold,
  },
});
