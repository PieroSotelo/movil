import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Theme } from '../constants/theme';
import StatusBadge from './status-badge';

interface DataCardProps {
  title: string;
  subtitle?: string;
  fields: { label: string; value: string }[];
  state?: string | null;
  icon?: keyof typeof Ionicons.glyphMap;
  initials?: string;
  imageUri?: string;
  actions?: React.ReactNode;
}

export default function DataCard({ title, subtitle, fields, state, icon = 'leaf-outline', initials, imageUri, actions }: DataCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.iconCircle}>
          {imageUri ? <Image source={{ uri: imageUri }} style={styles.image} /> : initials ? <Text style={styles.initials}>{initials}</Text> : <Ionicons name={icon} size={20} color={Theme.colors.primary} />}
        </View>
        <View style={styles.headingText}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
        <View style={styles.headingActions}><StatusBadge state={state} />{actions}</View>
      </View>
      <View style={styles.fields}>
        {fields.map((field) => (
          <View key={`${field.label}-${field.value}`} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>
            <Text style={styles.value}>{field.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Theme.colors.surface, borderRadius: Theme.radius.lg, gap: 17, padding: 18, ...Theme.shadow },
  heading: { alignItems: 'center', flexDirection: 'row', gap: 11 },
  iconCircle: { alignItems: 'center', backgroundColor: Theme.colors.primarySoft, borderRadius: Theme.radius.full, height: 42, justifyContent: 'center', width: 42 },
  initials: { color: Theme.colors.primaryDark, fontSize: 14, fontWeight: '800' },
  image: { borderRadius: Theme.radius.full, height: 42, width: 42 },
  headingText: { flex: 1, gap: 3 },
  title: { color: Theme.colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: Theme.colors.muted, fontSize: 12, lineHeight: 17 },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  field: { minWidth: '42%', flexGrow: 1, gap: 3 },
  label: { color: Theme.colors.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  value: { color: Theme.colors.text, fontSize: 13 },
  headingActions: { alignItems: 'flex-end', gap: 8 },
});
