import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { Theme } from '../constants/theme';

export default function EmptyState({ label }: { label: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>◌</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 32,
  },
  icon: {
    color: colors.accent,
    fontSize: 30,
  },
  label: {
    color: colors.textMuted,
    fontSize: Theme.typography.fontSizes.sm,
    fontWeight: Theme.typography.fontWeights.medium,
  },
});
