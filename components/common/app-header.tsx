import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import { BORDER_RADIUS, SPACING } from '../../constants/config';
import { THEME } from '../../constants/theme';

export interface AppHeaderProps {
  userName?: string;
}

export function AppHeader({ userName }: AppHeaderProps) {
  const initials = userName
    ? userName.split(' ').map((name) => name[0]).join('').slice(0, 2).toUpperCase()
    : 'LQ';

  return (
    <View style={styles.container}>
      <View style={styles.brandWrapper}>
        <View style={styles.logoMark}>
          <Text style={styles.logoText}>🌿</Text>
        </View>
        <View style={styles.brandText}>
          <Text style={styles.companyName}>Los Queens Agro</Text>
          <Text style={styles.companySuffix}>S.A.C.</Text>
        </View>
      </View>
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
    borderRadius: BORDER_RADIUS['2xl'],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
  },
  brandWrapper: { alignItems: 'center', flexDirection: 'row', gap: SPACING.md },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: BORDER_RADIUS.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  logoText: { fontSize: THEME.typography.fontSizes.xl },
  brandText: { gap: 1 },
  companyName: {
    color: colors.textOnDark,
    fontSize: THEME.typography.fontSizes.lg,
    fontWeight: THEME.typography.fontWeights.bold,
    letterSpacing: THEME.typography.letterSpacing.tight,
  },
  companySuffix: {
    color: colors.accentLight,
    fontSize: THEME.typography.fontSizes.xs,
    fontWeight: THEME.typography.fontWeights.semibold,
    letterSpacing: THEME.typography.letterSpacing.widest,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: BORDER_RADIUS.full,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  avatarText: {
    color: colors.primary,
    fontSize: THEME.typography.fontSizes.sm,
    fontWeight: THEME.typography.fontWeights.bold,
  },
});
