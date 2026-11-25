import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useBreakpoint } from '../hooks/use-breakpoint';

interface TopBarProps {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}

export default function TopBar({ title, subtitle, rightElement }: TopBarProps) {
  const { isDesktop } = useBreakpoint();

  if (!isDesktop) return null;

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.rightContainer}>
        {rightElement}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 24,
    paddingHorizontal: 32,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5EBE6',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F3D2E',
  },
  subtitle: {
    fontSize: 14,
    color: '#A0B3AC',
    marginTop: 4,
    fontWeight: '500',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
});
