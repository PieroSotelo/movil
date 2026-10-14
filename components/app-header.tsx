/**
 * AppHeader — Cabecera principal de la app.
 *
 * Muestra el logo, nombre de la empresa y avatar de usuario.
 * Se usa en la pantalla de inicio y en otras pantallas principales.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '../constants/colors';
import { BorderRadius, Spacing } from '../constants/config';
import { FontSizes, FontWeights, LetterSpacing } from '../constants/fonts';

interface AppHeaderProps {
  userName?: string;
}

export default function AppHeader({ userName }: AppHeaderProps) {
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

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.primary,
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
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BorderRadius.md,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  logoText: {
    fontSize: FontSizes.xl,
  },
  brandText: {
    gap: 2,
  },
  companyName: {
    color: Colors.textOnDark,
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.extrabold,
    letterSpacing: LetterSpacing.tight,
  },
  companySuffix: {
    color: Colors.accentLight,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    letterSpacing: LetterSpacing.widest,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.lg,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  avatarText: {
    color: Colors.primary,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.extrabold,
  },
});
