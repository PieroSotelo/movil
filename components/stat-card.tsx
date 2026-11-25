import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Theme } from '../constants/theme';

export default function StatCard({ label, value, icon, onPress }: { label: string; value?: number; icon: keyof typeof Ionicons.glyphMap; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value ?? 'sin datos'}`}
      style={styles.card}
    >
      <Ionicons name={icon} size={20} color={Theme.colors.primary} />
      <Text style={styles.value}>{value ?? '—'}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', backgroundColor: Theme.colors.surface, borderRadius: Theme.radius.md, flex: 1, gap: 5, paddingHorizontal: 6, paddingVertical: 14, ...Theme.shadow },
  value: { color: Theme.colors.primaryDark, fontSize: 21, fontWeight: '800' },
  label: { color: Theme.colors.muted, fontSize: 11, fontWeight: '600' },
});
