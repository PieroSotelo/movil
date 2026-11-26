import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { BorderRadius, Spacing } from '../constants/config';
import { FontSizes, FontWeights } from '../constants/fonts';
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
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: FontSizes.sm,
    textAlign: 'center',
  },
});
