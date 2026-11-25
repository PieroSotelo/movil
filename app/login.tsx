import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppInput } from '@/components/common';
import { Colors } from '@/constants/colors';
import { APP_NAME, APP_ROUTES } from '@/constants/config';
import { useAuth } from '@/hooks/use-auth';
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
      router.replace(APP_ROUTES.home);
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
            <Text style={styles.title}>{APP_NAME}</Text>
            <Text style={styles.subtitle}>Inicia sesión para continuar en el sistema</Text>

            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>🛡️ Acceso exclusivo para administradores (rol ADM)</Text>
            </View>

            <AppInput
              label="Correo electrónico de administrador"
              autoCapitalize="none"
              keyboardType="email-address"
              onChangeText={(text) => {
                setEmail(text);
                if (error) setError('');
              }}
              placeholder="usuario@ejemplo.com"
              value={email}
              error={error || undefined}
              wrapperStyle={styles.field}
              inputContainerStyle={styles.inputContainer}
            />

            <AppButton
              title={submitting ? 'Verificando credenciales...' : 'Ingresar'}
              onPress={submit}
              disabled={submitting}
              loading={submitting}
              variant="secondary"
              style={styles.button}
              labelStyle={styles.buttonText}
              accessibilityLabel="Ingresar"
            />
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
    backgroundColor: Colors.primaryTint,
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
    backgroundColor: Colors.surfaceSlateMuted,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.borderSlate,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 20,
  },
  adminBadgeText: {
    color: Colors.textSlateDark,
    fontSize: 12,
    fontWeight: '600',
  },
  field: {
    marginBottom: 16,
  },
  inputContainer: {
    backgroundColor: Colors.surfaceInput,
    borderColor: Colors.border,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    marginTop: 8,
    paddingVertical: 16,
  },
  buttonText: {
    color: Colors.textOnDark,
    fontSize: 15,
    fontWeight: '700',
  },
});
