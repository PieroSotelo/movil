import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getStoredValue<T>(key: string): Promise<T | null> {
  const value = await AsyncStorage.getItem(key);
  return value ? JSON.parse(value) as T : null;
}

export function setStoredValue<T>(key: string, value: T): Promise<void> {
  return AsyncStorage.setItem(key, JSON.stringify(value));
}

export function removeStoredValue(key: string): Promise<void> {
  return AsyncStorage.removeItem(key);
}
