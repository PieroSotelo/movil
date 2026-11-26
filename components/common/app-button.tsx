/**
 * AppButton — Botón reutilizable con variantes y accesibilidad completa.
 *
 * Ubicado en components/common según estándares arquitectónicos.
 * Soporta variantes primary, secondary, outline y ghost.
 */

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
import { BorderRadius, Spacing } from '../../constants/config';
import { Theme } from '../../constants/theme';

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

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variantStyles.container,
        pressed && variantStyles.pressed,
        disabled && styles.disabled,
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
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md + 2,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: Theme.typography.fontSizes.md,
    fontWeight: Theme.typography.fontWeights.bold,
    letterSpacing: Theme.typography.letterSpacing.wide,
  },
  icon: {
    fontSize: Theme.typography.fontSizes.lg,
  },
});

const variants: Record<ButtonVariant, {
  container: ViewStyle;
  pressed: ViewStyle;
  text: TextStyle;
}> = {
  primary: {
    container: {
      backgroundColor: colors.accent,
    },
    pressed: {
      backgroundColor: colors.accentWarm,
    },
    text: {
      color: colors.primary,
    },
  },
  secondary: {
    container: {
      backgroundColor: colors.primaryLight,
    },
    pressed: {
      backgroundColor: colors.primarySoft,
    },
    text: {
      color: colors.textOnDark,
    },
  },
  outline: {
    container: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
      borderWidth: 1.5,
    },
    pressed: {
      backgroundColor: colors.surfaceMuted,
    },
    text: {
      color: colors.textPrimary,
    },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
    },
    pressed: {
      backgroundColor: colors.surfaceMuted,
    },
    text: {
      color: colors.primarySoft,
    },
  },
};
