import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { colors } from '../../constants/colors';
import { BORDER_RADIUS, SPACING } from '../../constants/config';
import { THEME } from '../../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  labelStyle,
  accessibilityLabel,
}: ButtonProps) {
  const variantStyles = variants[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variantStyles.container,
        pressed && variantStyles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.textOnDark : colors.primary}
        />
      ) : (
        <>
          {icon && <Text style={[styles.icon, variantStyles.text]}>{icon}</Text>}
          <Text style={[styles.label, variantStyles.text, labelStyle]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export default AppButton;

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    gap: SPACING.sm,
    justifyContent: 'center',
    paddingHorizontal: SPACING['2xl'],
    paddingVertical: SPACING.md + 2,
  },
  disabled: { opacity: 0.5 },
  label: {
    fontSize: THEME.typography.fontSizes.md,
    fontWeight: THEME.typography.fontWeights.bold,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  icon: { fontSize: THEME.typography.fontSizes.lg },
});

const variants: Record<ButtonVariant, {
  container: ViewStyle;
  pressed: ViewStyle;
  text: TextStyle;
}> = {
  primary: {
    container: { backgroundColor: colors.accent },
    pressed: { backgroundColor: colors.accentWarm },
    text: { color: colors.primary },
  },
  secondary: {
    container: { backgroundColor: colors.primaryLight },
    pressed: { backgroundColor: colors.primarySoft },
    text: { color: colors.textOnDark },
  },
  outline: {
    container: { backgroundColor: 'transparent', borderColor: colors.border, borderWidth: 1.5 },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: { color: colors.textPrimary },
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: { color: colors.primarySoft },
  },
};
