import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/use-auth';
import { Colors } from '@/constants/colors';
import { isEmail } from '@/utils/validators';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Ingresa tu correo electrónico.');
      return;
    }
    if (!isEmail(cleanEmail)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await signIn(cleanEmail);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión. Solo se aceptan correos de administrador.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoIcon}>🌿</Text>
            </View>
            <Text style={styles.title}>Los Queens Agro</Text>
            <Text style={styles.subtitle}>Inicia sesión para continuar en el sistema</Text>

            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>🛡️ Acceso exclusivo para administradores (rol ADM)</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Correo electrónico de administrador</Text>
              <TextInput
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError('');
                }}
                placeholder="admin@losqueens.pe"
                placeholderTextColor={Colors.textLight}
                style={[styles.input, !!error && styles.inputError]}
                value={email}
                accessibilityLabel="Correo electrónico de administrador"
                accessibilityRole="none"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>

            <Pressable
              onPress={submit}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityLabel="Ingresar"
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                submitting && styles.buttonDisabled,
              ]}
            >
              <Text style={styles.buttonText}>
                {submitting ? 'Verificando credenciales...' : 'Ingresar'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 26,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  logoBadge: {
    alignItems: 'center',
    backgroundColor: '#E6EFEA',
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    marginBottom: 16,
    width: 52,
  },
  logoIcon: {
    fontSize: 26,
  },
  title: {
    color: Colors.primary,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 16,
  },
  adminBadge: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 20,
  },
  adminBadgeText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  field: {
    marginBottom: 16,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FAFCFA',
    borderColor: Colors.border,
    borderRadius: 12,
    borderWidth: 1.5,
    color: Colors.textPrimary,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: '#FFF5F5',
  },
  error: {
    color: Colors.error,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  button: {
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 12,
    marginTop: 8,
    paddingVertical: 16,
  },
  buttonPressed: {
    backgroundColor: Colors.primaryLight,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.textOnDark,
    fontSize: 15,
    fontWeight: '700',
  },
});
