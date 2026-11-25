import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '../constants/colors';
import { BorderRadius, Spacing } from '../constants/config';
import { FontSizes, FontWeights } from '../constants/fonts';
import Button from './ui/button';

export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>No se pudo cargar la información</Text>
      <Text style={styles.message}>{message}</Text>
      <Button title="Reintentar" onPress={onRetry} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.errorSurface,
    borderColor: Colors.errorBorder,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  title: {
    color: Colors.error,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    textAlign: 'center',
  },
  message: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    textAlign: 'center',
  },
});
