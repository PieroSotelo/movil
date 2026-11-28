/**
 * ScreenContainer — Contenedor base para todas las pantallas.
 *
 * Ubicado en components/common según estándares arquitectónicos.
 * Proporciona SafeAreaView + StatusBar consistente en toda la app.
 */

import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { Theme } from '../../constants/theme';
import AppShell from '../app-shell';

export interface ScreenContainerProps {
  children: React.ReactNode;
  backgroundColor?: string;
  statusBarStyle?: 'light-content' | 'dark-content';
  style?: ViewStyle;
}

export function ScreenContainer({
  children,
  backgroundColor = Theme.colors.background,
  statusBarStyle = 'dark-content',
  style,
}: ScreenContainerProps) {
  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={[styles.container, { backgroundColor }, style]}>
      <StatusBar style={statusBarStyle === 'light-content' ? 'light' : 'dark'} />
      <AppShell>
        {children}
      </AppShell>
    </SafeAreaView>
  );
}

export default ScreenContainer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
