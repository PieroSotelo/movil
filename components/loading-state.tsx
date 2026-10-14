import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colors } from '../constants/colors';
import { FontSizes } from '../constants/fonts';

export default function LoadingState({ label = 'Cargando información...' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.accent} />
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
    color: Colors.textMuted,
    fontSize: FontSizes.sm,
  },
});
