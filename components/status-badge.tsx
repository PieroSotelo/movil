import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants/theme';

export default function StatusBadge({ state }: { state?: string | null }) {
  if (!state) return null;
  const active = state === 'A';
  return (
    <View style={[styles.badge, active ? styles.active : styles.inactive]}>
      <View style={[styles.dot, { backgroundColor: active ? THEME.colors.primary : THEME.colors.danger }]} />
      <Text style={[styles.text, { color: active ? THEME.colors.primaryDark : THEME.colors.danger }]}>
        {active ? 'Activo' : 'Inactivo'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', borderRadius: THEME.radius.full, flexDirection: 'row', gap: 5, paddingHorizontal: 10, paddingVertical: 6 },
  active: { backgroundColor: THEME.colors.primarySoft },
  inactive: { backgroundColor: THEME.colors.dangerSoft },
  dot: { borderRadius: 4, height: 7, width: 7 },
  text: { fontSize: 11, fontWeight: '700' },
});
