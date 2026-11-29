import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { THEME } from '../constants/theme';

export default function LoadingState({ label = 'Cargando información...' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 32,
  },
  label: {
    color: colors.textMuted,
    fontSize: THEME.typography.fontSizes.sm,
  },
});
