/**
 * AppInput — Campo de texto reutilizable.
 *
 * Ubicado en components/common según estándares arquitectónicos.
 * Input estilizado con label, icono opcional, accesibilidad y estado de error.
 */

import React, { useId, useState } from 'react';
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';

import { colors } from '../../constants/colors';
import { BORDER_RADIUS, SPACING } from '../../constants/config';
import { THEME } from '../../constants/theme';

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
  const inputId = useId();
  const labelId = `${inputId}-label`;
  const errorId = `${inputId}-error`;

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {label && (
        <Text nativeID={labelId} style={styles.label}>
          {label}
        </Text>
      )}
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
          placeholderTextColor={colors.textLight}
          accessibilityLabel={
            error
              ? `${label || rest.placeholder || 'Campo de texto'}. Error: ${error}`
              : label || rest.placeholder
          }
          accessibilityRole="none"
          accessibilityLabelledBy={error ? [labelId, errorId] : label ? labelId : undefined}
          accessibilityHint={error ? `Error: ${error}` : rest.accessibilityHint}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...rest}
        />
      </View>
      {error ? (
        <Text
          nativeID={errorId}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.errorText}
        >
          ⚠ {error}
        </Text>
      ) : null}
    </View>
  );
}

export default AppInput;

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  label: {
    color: colors.textSecondary,
    fontSize: THEME.typography.fontSizes.sm,
    fontWeight: THEME.typography.fontWeights.semibold,
    marginLeft: SPACING.xs,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: colors.dangerSoftBg,
  },
  icon: {
    fontSize: THEME.typography.fontSizes.lg,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: THEME.typography.fontSizes.md,
    paddingVertical: SPACING.md + 2,
  },
  errorText: {
    color: colors.error,
    fontSize: THEME.typography.fontSizes.xs,
    fontWeight: THEME.typography.fontWeights.semibold,
    marginLeft: SPACING.xs,
  },
});
