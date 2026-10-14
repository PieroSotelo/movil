/**
 * ScreenContainer — Contenedor base para todas las pantallas.
 *
 * Proporciona SafeAreaView + StatusBar consistente en toda la app.
 */

import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet, ViewStyle } from 'react-native';

import { Theme } from '../constants/theme';
import AppShell from './app-shell';

interface ScreenContainerProps {
  children: React.ReactNode;
  backgroundColor?: string;
  statusBarStyle?: 'light-content' | 'dark-content';
  style?: ViewStyle;
}

export default function ScreenContainer({
  children,
  backgroundColor = Theme.colors.background,
  statusBarStyle = 'dark-content',
  style,
}: ScreenContainerProps) {
  return (
    <SafeAreaView style={[styles.container, { backgroundColor }, style]}>
      <StatusBar barStyle={statusBarStyle} backgroundColor={backgroundColor} />
      <AppShell>
        {children}
      </AppShell>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
