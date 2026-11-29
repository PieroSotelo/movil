import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { THEME } from '../constants/theme';

export default function StatCard({ label, value, icon, onPress }: { label: string; value?: number; icon: keyof typeof Ionicons.glyphMap; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value ?? 'sin datos'}`}
      style={styles.card}
    >
      <Ionicons name={icon} size={20} color={THEME.colors.primary} />
      <Text style={styles.value}>{value ?? '—'}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', backgroundColor: THEME.colors.surface, borderRadius: THEME.radius.md, flex: 1, gap: 5, paddingHorizontal: 6, paddingVertical: 14, ...THEME.shadow },
  value: { color: THEME.colors.primaryDark, fontSize: 21, fontWeight: '800' },
  label: { color: THEME.colors.muted, fontSize: 11, fontWeight: '600' },
});
