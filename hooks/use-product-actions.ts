import { useCallback, useRef, useState } from 'react';
import type { Product, ProductInput } from '@/types';
import {
  createProduct,
  deleteProduct,
  restoreProduct,
  updateProduct,
} from '@/services/products.service';

export function useProductActions() {
  const [saving, setSaving] = useState(false);
  const saveInProgress = useRef(false);

  const saveProduct = useCallback(async (
    id: string | null,
    data: ProductInput,
  ): Promise<Product> => {
    if (saveInProgress.current) throw new Error('Ya se está guardando un producto.');
    saveInProgress.current = true;
    setSaving(true);
    try {
      return id ? await updateProduct(id, data) : await createProduct(data);
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  }, []);

  const removeProduct = useCallback((id: string) => deleteProduct(id), []);
  const restoreProductRecord = useCallback((id: string) => restoreProduct(id), []);

  return { saving, saveProduct, removeProduct, restoreProduct: restoreProductRecord };
}

export default useProductActions;
