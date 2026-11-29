import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from './common';
import { THEME } from '../constants/theme';

export default function SectionHeader({ title, subtitle, actionLabel, onAction, rightElement }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void; rightElement?: React.ReactNode }) {
  return (
    <View style={styles.container}>
      <View style={styles.copy}><Text style={styles.title}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}</View>
      <View style={styles.actions}>
        {rightElement}
        {actionLabel ? <AppButton
          title={actionLabel}
          onPress={onAction}
          variant="ghost"
          style={styles.actionButton}
          labelStyle={styles.action}
        /> : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  actionButton: { paddingHorizontal: 0, paddingVertical: 0 },
  copy: { gap: 3 },
  title: { color: THEME.colors.text, fontSize: 19, fontWeight: '800' },
  subtitle: { color: THEME.colors.muted, fontSize: 12 },
  action: { color: THEME.colors.primary, fontSize: 12, fontWeight: '800' },
});
