import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { BORDER_RADIUS, SPACING } from '../constants/config';
import { THEME } from '../constants/theme';
import { AppButton } from './common';

export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>No se pudo cargar la información</Text>
      <Text style={styles.message}>{message}</Text>
      <AppButton title="Reintentar" onPress={onRetry} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.errorSurface,
    borderColor: colors.errorBorder,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  title: {
    color: colors.error,
    fontSize: THEME.typography.fontSizes.md,
    fontWeight: THEME.typography.fontWeights.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: THEME.typography.fontSizes.sm,
    textAlign: 'center',
  },
});
