import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Theme } from '../../constants/theme';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastFeedbackProps {
  visible: boolean;
  message: string;
  type?: ToastType;
  onDismiss: () => void;
  durationMs?: number;
}

export function ToastFeedback({
  visible,
  message,
  type = 'info',
  onDismiss,
  durationMs = 3500,
}: ToastFeedbackProps) {
  const [translateY] = useState(() => new Animated.Value(-60));
  const [opacity] = useState(() => new Animated.Value(0));

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -60,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  }, [opacity, translateY, onDismiss]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        dismiss();
      }, durationMs);

      return () => clearTimeout(timer);
    } else {
      translateY.setValue(-60);
      opacity.setValue(0);
    }
  }, [visible, durationMs, dismiss, opacity, translateY]);

  if (!visible) return null;

  const getStyleProps = () => {
    switch (type) {
      case 'success':
        return {
          bg: '#EAF8F1',
          border: '#2E7D5B',
          text: '#0F3D2E',
          icon: 'checkmark-circle' as const,
          iconColor: '#2E7D5B',
        };
      case 'error':
        return {
          bg: '#FDF2F2',
          border: '#D32F2F',
          text: '#7A1C1C',
          icon: 'alert-circle' as const,
          iconColor: '#D32F2F',
        };
      case 'warning':
        return {
          bg: '#FFFBEB',
          border: '#D97706',
          text: '#92400E',
          icon: 'warning' as const,
          iconColor: '#D97706',
        };
      case 'info':
      default:
        return {
          bg: '#EEF6FF',
          border: '#2563EB',
          text: '#1E3A8A',
          icon: 'information-circle' as const,
          iconColor: '#2563EB',
        };
    }
  };

  const styleProps = getStyleProps();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: styleProps.bg,
          borderColor: styleProps.border,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.content}>
        <Ionicons name={styleProps.icon} size={22} color={styleProps.iconColor} />
        <Text style={[styles.message, { color: styleProps.text }]} numberOfLines={2}>
          {message}
        </Text>
      </View>
      <Pressable
        onPress={dismiss}
        hitSlop={8}
        style={styles.closeButton}
        accessibilityRole="button"
        accessibilityLabel="Cerrar aviso"
      >
        <Ionicons name="close" size={18} color={styleProps.text} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 9999,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 8,
  },
  message: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 2,
  },
});

export default ToastFeedback;
