import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { THEME } from '../constants/theme';

export default function FilterChips({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.row}>
      {['Todos', 'Activos', 'Inactivos'].map((item) => (
        <Pressable
          key={item}
          onPress={() => onChange(item)}
          accessibilityRole="button"
          accessibilityLabel={`Filtrar por ${item}`}
          accessibilityState={{ selected: value === item }}
          style={[styles.chip, value === item && styles.selected]}
        >
          <Text style={[styles.text, value === item && styles.selectedText]}>{item}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: { backgroundColor: THEME.colors.surface, borderColor: THEME.colors.border, borderRadius: THEME.radius.full, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 8 },
  selected: { backgroundColor: THEME.colors.primary },
  text: { color: THEME.colors.muted, fontSize: 12, fontWeight: '700' },
  selectedText: { color: colors.textOnDark },
});
