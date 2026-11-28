import { useCallback, useRef, useState } from 'react';
import type { Supplier, SupplierInput } from '@/types';
import {
  createSupplier,
  deleteSupplier,
  restoreSupplier,
  updateSupplier,
} from '@/services/suppliers.service';

export function useSupplierMutations() {
  const [saving, setSaving] = useState(false);
  const saveInProgress = useRef(false);

  const saveSupplier = useCallback(async (
    id: string | null,
    data: SupplierInput,
  ): Promise<Supplier> => {
    if (saveInProgress.current) throw new Error('Ya se está guardando un proveedor.');
    saveInProgress.current = true;
    setSaving(true);
    try {
      return id ? await updateSupplier(id, data) : await createSupplier(data);
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  }, []);

  const removeSupplier = useCallback((id: string) => deleteSupplier(id), []);
  const restoreSupplierRecord = useCallback((id: string) => restoreSupplier(id), []);

  return { saving, saveSupplier, removeSupplier, restoreSupplier: restoreSupplierRecord };
}

export default useSupplierMutations;
