import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '../constants/colors';
import { FontSizes, FontWeights } from '../constants/fonts';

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
    color: Colors.accent,
    fontSize: 30,
  },
  label: {
    color: Colors.textMuted,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
  },
});
