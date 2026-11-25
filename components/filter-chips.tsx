import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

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
  chip: { backgroundColor: Theme.colors.surface, borderColor: Theme.colors.border, borderRadius: Theme.radius.full, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 8 },
  selected: { backgroundColor: Theme.colors.primary },
  text: { color: Theme.colors.muted, fontSize: 12, fontWeight: '700' },
  selectedText: { color: Colors.textOnDark },
});
