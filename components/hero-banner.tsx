import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Theme } from '../constants/theme';

export default function HeroBanner() {
  return (
    <LinearGradient colors={['#2E9E4F', '#176C3A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
      <View style={styles.copy}>
        <Text style={styles.kicker}>LOS QUEENS AGRO</Text>
        <Text style={styles.title}>Potencia y protege cada cultivo</Text>
        <Text style={styles.subtitle}>Todo tu catálogo agrícola, en un solo lugar.</Text>
      </View>
      <Ionicons name="leaf-outline" size={68} color="rgba(255,255,255,0.22)" />
      <View style={styles.hill} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: { alignItems: 'center', borderRadius: Theme.radius.lg, flexDirection: 'row', justifyContent: 'space-between', minHeight: 155, overflow: 'hidden', padding: 22, ...Theme.shadow },
  copy: { flex: 1, gap: 8, zIndex: 1 },
  kicker: { color: '#D9F4DD', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#FFFFFF', fontSize: 23, fontWeight: '800', lineHeight: 28, maxWidth: 245 },
  subtitle: { color: '#D9F4DD', fontSize: 12 },
  hill: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 100, bottom: -65, height: 150, position: 'absolute', right: -30, width: 280 },
});
