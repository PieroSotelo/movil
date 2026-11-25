import { get, patch, post, put } from './api';
import { SupplierLocalService } from './supplier-local.service';
import type { Supplier, SupplierInput } from '@/types';
import { decodeSupplier, decodeSuppliers, decodeVoid } from '@/utils/api-validation';

const SUPPLIERS_PATH = '/api/suppliers';

export interface SupplierLoadResult {
  suppliers: Supplier[];
  isOffline: boolean;
  cacheDate: string | null;
  cacheError: string | null;
  networkError: string | null;
}

export async function getSuppliers(): Promise<Supplier[]> {
  return get(SUPPLIERS_PATH, decodeSuppliers);
}

export async function getSuppliersWithCache(): Promise<SupplierLoadResult> {
  let suppliers: Supplier[];
  try {
    suppliers = await getSuppliers();
  } catch (error) {
    let cached: { suppliers: Supplier[]; savedAt: string | null } | null = null;
    try {
      cached = await SupplierLocalService.getCachedSuppliers();
    } catch {
      cached = null;
    }

    if (cached && cached.suppliers.length > 0) {
      return {
        suppliers: cached.suppliers,
        isOffline: true,
        cacheDate: cached.savedAt,
        cacheError: null,
        networkError: error instanceof Error ? error.message : 'Error de conexión con el servidor.',
      };
    }

    throw error;
  }

  try {
    await SupplierLocalService.setCachedSuppliers(suppliers);
    return { suppliers, isOffline: false, cacheDate: null, cacheError: null, networkError: null };
  } catch (error) {
    return {
      suppliers,
      isOffline: false,
      cacheDate: null,
      cacheError: error instanceof Error ? error.message : 'No se pudo actualizar la caché local.',
      networkError: null,
    };
  }
}

export function createSupplier(data: SupplierInput): Promise<Supplier> {
  return post(SUPPLIERS_PATH, data, decodeSupplier);
}

export function updateSupplier(id: string, data: SupplierInput): Promise<Supplier> {
  return put(`${SUPPLIERS_PATH}/${id}`, data, decodeSupplier);
}

export function deleteSupplier(id: string): Promise<void> {
  return patch(`${SUPPLIERS_PATH}/${id}/delete`, undefined, decodeVoid);
}

export function restoreSupplier(id: string): Promise<void> {
  return patch(`${SUPPLIERS_PATH}/${id}/restore`, undefined, decodeVoid);
}
