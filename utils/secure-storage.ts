import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const memoryStorage = new Map<string, string>();

/**
 * Almacenamiento seguro para datos sensibles de sesión y autenticación.
 * Usa expo-secure-store en iOS/Android y sessionStorage en web.
 */
export async function getSecureValue<T>(key: string): Promise<T | null> {
  if (Platform.OS === 'web') {
    try {
      const raw = globalThis.sessionStorage?.getItem(key) ?? memoryStorage.get(key) ?? null;
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      const raw = memoryStorage.get(key) ?? null;
      return raw ? (JSON.parse(raw) as T) : null;
    }
  }

  const raw = await SecureStore.getItemAsync(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function setSecureValue<T>(key: string, value: T): Promise<void> {
  const serialized = JSON.stringify(value);
  if (Platform.OS === 'web') {
    memoryStorage.set(key, serialized);
    try {
      globalThis.sessionStorage?.setItem(key, serialized);
    } catch {
      // Ignorar si sessionStorage está deshabilitado en el navegador
    }
    return;
  }

  await SecureStore.setItemAsync(key, serialized);
}

export async function removeSecureValue(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    memoryStorage.delete(key);
    try {
      globalThis.sessionStorage?.removeItem(key);
    } catch {
      // Ignorar si sessionStorage está deshabilitado en el navegador
    }
    return;
  }

  await SecureStore.deleteItemAsync(key);
}
