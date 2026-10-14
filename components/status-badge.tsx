import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Theme } from '../constants/theme';

export default function StatusBadge({ state }: { state?: string | null }) {
  if (!state) return null;
  const active = state === 'A';
  return (
    <View style={[styles.badge, active ? styles.active : styles.inactive]}>
      <View style={[styles.dot, { backgroundColor: active ? Theme.colors.primary : Theme.colors.danger }]} />
      <Text style={[styles.text, { color: active ? Theme.colors.primaryDark : Theme.colors.danger }]}>
        {active ? 'Activo' : 'Inactivo'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', borderRadius: Theme.radius.full, flexDirection: 'row', gap: 5, paddingHorizontal: 10, paddingVertical: 6 },
  active: { backgroundColor: Theme.colors.primarySoft },
  inactive: { backgroundColor: Theme.colors.dangerSoft },
  dot: { borderRadius: 4, height: 7, width: 7 },
  text: { fontSize: 11, fontWeight: '700' },
});
