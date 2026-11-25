import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../../constants/colors';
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
          bg: Colors.successToastBg,
          border: Colors.successToastBorder,
          text: Colors.primary,
          icon: 'checkmark-circle' as const,
          iconColor: Colors.successToastBorder,
        };
      case 'error':
        return {
          bg: Colors.dangerSoftBg,
          border: Colors.dangerToastBorder,
          text: Colors.dangerToastText,
          icon: 'alert-circle' as const,
          iconColor: Colors.dangerToastBorder,
        };
      case 'warning':
        return {
          bg: Colors.warningSoft,
          border: Colors.warningAccent,
          text: Colors.warningText,
          icon: 'warning' as const,
          iconColor: Colors.warningAccent,
        };
      case 'info':
      default:
        return {
          bg: Colors.infoToastBg,
          border: Colors.infoBright,
          text: Colors.infoToastText,
          icon: 'information-circle' as const,
          iconColor: Colors.infoBright,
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
    shadowColor: Colors.black,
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
