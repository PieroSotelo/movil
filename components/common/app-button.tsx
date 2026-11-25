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

import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/config';
import { FontSizes, FontWeights, LetterSpacing } from '../../constants/fonts';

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
          color={variant === 'primary' ? Colors.textOnDark : Colors.primary}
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
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    letterSpacing: LetterSpacing.wide,
  },
  icon: {
    fontSize: FontSizes.lg,
  },
});

const variants: Record<ButtonVariant, {
  container: ViewStyle;
  pressed: ViewStyle;
  text: TextStyle;
}> = {
  primary: {
    container: {
      backgroundColor: Colors.accent,
    },
    pressed: {
      backgroundColor: Colors.accentWarm,
    },
    text: {
      color: Colors.primary,
    },
  },
  secondary: {
    container: {
      backgroundColor: Colors.primaryLight,
    },
    pressed: {
      backgroundColor: Colors.primarySoft,
    },
    text: {
      color: Colors.textOnDark,
    },
  },
  outline: {
    container: {
      backgroundColor: 'transparent',
      borderColor: Colors.border,
      borderWidth: 1.5,
    },
    pressed: {
      backgroundColor: Colors.surfaceMuted,
    },
    text: {
      color: Colors.textPrimary,
    },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
    },
    pressed: {
      backgroundColor: Colors.surfaceMuted,
    },
    text: {
      color: Colors.primarySoft,
    },
  },
};
