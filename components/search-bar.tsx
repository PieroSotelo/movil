import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppInput } from './common';
import { Theme } from '../constants/theme';

export default function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (value: string) => void; placeholder: string }) {
  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={19} color={Theme.colors.muted} />
      <AppInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Theme.colors.muted}
        style={styles.input}
        wrapperStyle={styles.inputWrapper}
        inputContainerStyle={styles.inputContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', backgroundColor: Theme.colors.surface, borderColor: Theme.colors.border, borderRadius: Theme.radius.md, borderWidth: 1, flexDirection: 'row', gap: 9, paddingHorizontal: 14, paddingVertical: 11 },
  inputWrapper: { flex: 1, gap: 0, marginBottom: 0 },
  inputContainer: { backgroundColor: 'transparent', borderWidth: 0, gap: 0, paddingHorizontal: 0 },
  input: { color: Theme.colors.text, flex: 1, fontSize: 14, paddingVertical: 0 },
});
