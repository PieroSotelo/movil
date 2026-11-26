import * as ImagePicker from 'expo-image-picker';
import { showMessage } from '@/utils/feedback';

type ImageSource = 'camera' | 'library';

interface ImagePickerOptions {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
}

export async function pickImage(
  source: ImageSource,
  purpose: string,
  options: ImagePickerOptions = {},
): Promise<string | null> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (permission.status !== 'granted') {
    const subject = source === 'camera' ? 'cámara' : 'galería';
    const message = permission.canAskAgain
      ? `Para ${purpose}, permite el acceso a la ${subject}.`
      : `El permiso de ${subject} está bloqueado. Habilítalo en la configuración del dispositivo.`;
    showMessage(`Permiso de ${subject} requerido`, message);
    return null;
  }

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], ...options })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], ...options });

  return result.canceled ? null : result.assets[0]?.uri ?? null;
}
