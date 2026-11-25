/**
 * AppInput — Campo de texto reutilizable.
 *
 * Ubicado en components/common según estándares arquitectónicos.
 * Input estilizado con label, icono opcional, accesibilidad y estado de error.
 */

import React, { useState } from 'react';
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';

import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/config';
import { FontSizes, FontWeights } from '../../constants/fonts';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: string;
  wrapperStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  error,
  icon,
  style,
  wrapperStyle,
  inputContainerStyle,
  ...rest
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          error ? styles.inputError : null,
          inputContainerStyle,
        ]}
      >
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={Colors.textLight}
          accessibilityLabel={label || rest.placeholder}
          accessibilityRole="none"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...rest}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default AppInput;

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    marginLeft: Spacing.xs,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: '#FDF2F2',
  },
  icon: {
    fontSize: FontSizes.lg,
  },
  input: {
    color: Colors.textPrimary,
    flex: 1,
    fontSize: FontSizes.md,
    paddingVertical: Spacing.md + 2,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSizes.xs,
    marginLeft: Spacing.xs,
  },
});
