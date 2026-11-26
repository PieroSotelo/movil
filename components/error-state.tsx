import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { BorderRadius, Spacing } from '../constants/config';
import { Theme } from '../constants/theme';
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
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  title: {
    color: colors.error,
    fontSize: Theme.typography.fontSizes.md,
    fontWeight: Theme.typography.fontWeights.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: Theme.typography.fontSizes.sm,
    textAlign: 'center',
  },
});
