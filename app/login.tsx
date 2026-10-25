import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/hooks/use-auth';
import { Colors } from '@/constants/colors';
import { isEmail } from '@/utils/validators';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    if (!isEmail(email)) {
      setError('Ingresa un correo válido.');
      return;
    }
    setError('');
    await signIn(email);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Los Queens Agro</Text>
      <Text style={styles.subtitle}>Inicia sesión para continuar</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} placeholder="Correo electrónico" style={styles.input} value={email} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable onPress={submit} style={styles.button}><Text style={styles.buttonText}>Ingresar</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: Colors.background, flex: 1, justifyContent: 'center', padding: 24 },
  title: { color: Colors.primary, fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: Colors.textSecondary, marginBottom: 24 },
  input: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 12, borderWidth: 1, padding: 14 },
  error: { color: Colors.error, marginTop: 8 },
  button: { alignItems: 'center', backgroundColor: Colors.primary, borderRadius: 12, marginTop: 20, padding: 15 },
  buttonText: { color: Colors.textOnDark, fontWeight: '700' },
});
