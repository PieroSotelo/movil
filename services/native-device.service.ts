import * as Haptics from 'expo-haptics';
import { Linking, Platform } from 'react-native';

export type HapticFeedbackVariant = 'success' | 'warning' | 'error' | 'light' | 'medium' | 'heavy';

export const NativeDeviceService = {
  /**
   * Ejecuta vibración háptica en dispositivos nativos. En Web no produce error.
   */
  async triggerHaptic(variant: HapticFeedbackVariant = 'light'): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      switch (variant) {
        case 'success':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'heavy':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'medium':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'light':
        default:
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
      }
    } catch {
      // Dispositivos sin hardware háptico ignoran silenciosamente
    }
  },

  /**
   * Inicia una llamada telefónica nativa con el número del proveedor.
   */
  async callPhone(phoneNumber: string): Promise<boolean> {
    const cleanNumber = phoneNumber.replace(/[^\d+]/g, '');
    if (!cleanNumber) return false;
    const url = `tel:${cleanNumber}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await this.triggerHaptic('medium');
        await Linking.openURL(url);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  /**
   * Abre chat de WhatsApp con mensaje comercial predefinido.
   */
  async openWhatsApp(phoneNumber: string, supplierName?: string): Promise<boolean> {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    if (!cleanNumber) return false;

    // Si tiene 9 dígitos (formato celular Perú), añade prefijo 51
    const internationalNumber = cleanNumber.length === 9 ? `51${cleanNumber}` : cleanNumber;
    const message = encodeURIComponent(
      `Hola ${supplierName ? supplierName : ''}, nos comunicamos desde Los Queens Agro S.A.C. para coordinar el abastecimiento de insumos agrícolas.`
    );
    const url = `https://wa.me/${internationalNumber}?text=${message}`;

    try {
      await this.triggerHaptic('light');
      await Linking.openURL(url);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Abre el cliente de correo predeterminado del sistema operativo.
   */
  async sendEmail(email: string, supplierName?: string): Promise<boolean> {
    const cleanEmail = email.trim();
    if (!cleanEmail) return false;
    const subject = encodeURIComponent(`Contacto Comercial - Los Queens Agro S.A.C. [${supplierName || ''}]`);
    const url = `mailto:${cleanEmail}?subject=${subject}`;
    try {
      await this.triggerHaptic('light');
      await Linking.openURL(url);
      return true;
    } catch {
      return false;
    }
  },
};

