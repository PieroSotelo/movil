import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { useBreakpoint } from '../hooks/use-breakpoint';
import Sidebar from './sidebar';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const { isDesktop } = useBreakpoint();

  if (isDesktop) {
    return (
      <View style={styles.desktopContainer}>
        <Sidebar />
        <View style={styles.mainContent}>
          {children}
        </View>
      </View>
    );
  }

  // Mobile / Tablet: diseño original sin cambios
  return <>{children}</>;
}

const styles = StyleSheet.create({
  desktopContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.surfaceShell,
  },
  mainContent: {
    flex: 1,
    overflow: 'hidden',
  },
});
