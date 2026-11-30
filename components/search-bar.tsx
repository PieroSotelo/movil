import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppInput } from './common';
import { THEME } from '../constants/theme';

export default function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (value: string) => void; placeholder: string }) {
  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={19} color={THEME.colors.muted} />
      <AppInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={THEME.colors.muted}
        accessibilityLabel={placeholder || 'Buscar'}
        style={styles.input}
        wrapperStyle={styles.inputWrapper}
        inputContainerStyle={styles.inputContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', backgroundColor: THEME.colors.surface, borderColor: THEME.colors.border, borderRadius: THEME.radius.md, borderWidth: 1, flexDirection: 'row', gap: 9, paddingHorizontal: 14, paddingVertical: 11 },
  inputWrapper: { flex: 1, gap: 0, marginBottom: 0 },
  inputContainer: { backgroundColor: 'transparent', borderWidth: 0, gap: 0, paddingHorizontal: 0 },
  input: { color: THEME.colors.text, flex: 1, fontSize: 14, paddingVertical: 0 },
});
