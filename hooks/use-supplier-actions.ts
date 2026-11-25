import { useCallback } from 'react';
import { NativeDeviceService, type HapticFeedbackVariant } from '@/services/native-device.service';

export function useSupplierActions() {
  const triggerHaptic = useCallback(async (variant: HapticFeedbackVariant = 'light') => {
    await NativeDeviceService.triggerHaptic(variant);
  }, []);

  const callPhone = useCallback((phone: string) => NativeDeviceService.callPhone(phone), []);

  const openWhatsApp = useCallback(
    (phone: string, commercialName?: string) => NativeDeviceService.openWhatsApp(phone, commercialName),
    []
  );

  const sendEmail = useCallback(
    (email: string, commercialName?: string) => NativeDeviceService.sendEmail(email, commercialName),
    []
  );

  return {
    triggerHaptic,
    callPhone,
    openWhatsApp,
    sendEmail,
  };
}

export default useSupplierActions;
