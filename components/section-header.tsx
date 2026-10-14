import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Theme } from '../constants/theme';

export default function SectionHeader({ title, subtitle, actionLabel, onAction }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.copy}><Text style={styles.title}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}</View>
      {actionLabel ? <Pressable onPress={onAction}><Text style={styles.action}>{actionLabel}</Text></Pressable> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  copy: { gap: 3 },
  title: { color: Theme.colors.text, fontSize: 19, fontWeight: '800' },
  subtitle: { color: Theme.colors.muted, fontSize: 12 },
  action: { color: Theme.colors.primary, fontSize: 12, fontWeight: '800' },
});
