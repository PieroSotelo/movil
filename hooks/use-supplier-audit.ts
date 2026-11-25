import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { NativeDeviceService, type HapticFeedbackVariant } from '@/services/native-device.service';
import { NotificationService } from '@/services/notification.service';

export function useSupplierAudit() {
  const [scheduling, setScheduling] = useState(false);

  const triggerHaptic = useCallback(async (variant: HapticFeedbackVariant = 'light') => {
    await NativeDeviceService.triggerHaptic(variant);
  }, []);

  const scheduleAuditReminder = useCallback(
    async (
      commercialName: string,
      ruc: string,
      delaySeconds: number,
      note?: string
    ): Promise<{ ok: boolean; message: string }> => {
      setScheduling(true);
      try {
        if (Platform.OS !== 'web') {
          await NativeDeviceService.triggerHaptic('medium');
        }
        const id = await NotificationService.scheduleSupplierAuditReminder(
          commercialName,
          ruc,
          delaySeconds,
          note?.trim() || undefined
        );

        if (id) {
          await NativeDeviceService.triggerHaptic('success');
          return { ok: true, message: id };
        }

        await NativeDeviceService.triggerHaptic('error');
        return {
          ok: false,
          message: 'No se pudo programar el recordatorio. Revisa los permisos de notificaciones.',
        };
      } catch (error) {
        await NativeDeviceService.triggerHaptic('error');
        return {
          ok: false,
          message:
            error instanceof Error
              ? `No se pudo programar el recordatorio: ${error.message}`
              : 'No se pudo programar el recordatorio nativo.',
        };
      } finally {
        setScheduling(false);
      }
    },
    []
  );

  return {
    scheduling,
    triggerHaptic,
    scheduleAuditReminder,
  };
}

export default useSupplierAudit;
