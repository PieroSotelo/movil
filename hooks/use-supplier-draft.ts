import { useCallback } from 'react';
import { NativeDeviceService, type HapticFeedbackVariant } from '@/services/native-device.service';
import { SupplierLocalService, type SupplierDraft } from '@/services/supplier-local.service';

export type { SupplierDraft };

export function useSupplierDraft() {
  const triggerHaptic = useCallback(async (variant: HapticFeedbackVariant = 'light') => {
    await NativeDeviceService.triggerHaptic(variant);
  }, []);

  const loadDraft = useCallback(() => SupplierLocalService.getSupplierDraft(), []);

  const saveDraft = useCallback(
    (draft: Omit<SupplierDraft, 'savedAt'>) => SupplierLocalService.saveSupplierDraft(draft),
    []
  );

  const clearDraft = useCallback(() => SupplierLocalService.clearSupplierDraft(), []);

  return {
    triggerHaptic,
    loadDraft,
    saveDraft,
    clearDraft,
  };
}

export default useSupplierDraft;
