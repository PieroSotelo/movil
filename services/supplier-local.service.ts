import type { Supplier } from '@/types';
import { getStoredValue, removeStoredValue, setStoredValue } from '@/utils/storage';

const SUPPLIERS_CACHE_KEY = '@los_queens_agro:suppliers_cache';
const SUPPLIERS_CACHE_TIMESTAMP_KEY = '@los_queens_agro:suppliers_cache_ts';
const SUPPLIER_DRAFT_KEY = '@los_queens_agro:supplier_form_draft';
const SUPPLIER_PHOTOS_KEY = '@los_queens_agro:supplier_photos_map';

export interface SupplierDraft {
  commercialName: string;
  ruc: string;
  phone: string;
  email: string;
  ubigeoCode: string;
  address: string;
  photoUri?: string | null;
  savedAt: string;
  isEditing?: boolean;
  editingId?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeSupplierDraft(value: unknown): SupplierDraft | null {
  if (value === null) return null;
  if (!isRecord(value)) {
    throw new TypeError('El borrador local del proveedor no tiene un formato válido.');
  }

  const data = value;
  const requiredString = (field: string) => {
    const fieldValue = data[field];
    if (typeof fieldValue !== 'string') {
      throw new TypeError(`El campo ${field} del borrador local no es válido.`);
    }
    return fieldValue;
  };
  const photoUri = data.photoUri;
  const isEditing = data.isEditing;
  const editingId = data.editingId;
  if (photoUri !== undefined && photoUri !== null && typeof photoUri !== 'string') {
    throw new TypeError('La imagen del borrador local no es válida.');
  }
  if (isEditing !== undefined && typeof isEditing !== 'boolean') {
    throw new TypeError('El estado del borrador local no es válido.');
  }
  if (editingId !== undefined && editingId !== null && typeof editingId !== 'string') {
    throw new TypeError('El identificador del borrador local no es válido.');
  }

  return {
    commercialName: requiredString('commercialName'),
    ruc: requiredString('ruc'),
    phone: requiredString('phone'),
    email: requiredString('email'),
    ubigeoCode: requiredString('ubigeoCode'),
    address: requiredString('address'),
    savedAt: requiredString('savedAt'),
    ...(photoUri !== undefined ? { photoUri } : {}),
    ...(isEditing !== undefined ? { isEditing } : {}),
    ...(editingId !== undefined ? { editingId } : {}),
  };
}

export const SupplierLocalService = {
  /**
   * Obtiene la lista de proveedores guardada en caché local.
   */
  async getCachedSuppliers(): Promise<{ suppliers: Supplier[]; savedAt: string | null } | null> {
    const suppliers = await getStoredValue<Supplier[]>(SUPPLIERS_CACHE_KEY);
    if (!suppliers) return null;
    const savedAt = await getStoredValue<string>(SUPPLIERS_CACHE_TIMESTAMP_KEY);
    return { suppliers, savedAt };
  },

  /**
   * Guarda la lista de proveedores en caché para navegación offline.
   */
  async setCachedSuppliers(suppliers: Supplier[]): Promise<void> {
    await setStoredValue(SUPPLIERS_CACHE_KEY, suppliers);
    await setStoredValue(SUPPLIERS_CACHE_TIMESTAMP_KEY, new Date().toISOString());
  },

  /**
   * Obtiene el borrador no guardado del formulario de proveedor.
   */
  async getSupplierDraft(): Promise<SupplierDraft | null> {
    return decodeSupplierDraft(await getStoredValue<unknown>(SUPPLIER_DRAFT_KEY));
  },

  /**
   * Guarda automáticamente el borrador mientras el usuario llena el formulario.
   */
  async saveSupplierDraft(draft: Omit<SupplierDraft, 'savedAt'>): Promise<void> {
    const payload: SupplierDraft = {
      commercialName: draft.commercialName,
      ruc: draft.ruc,
      phone: draft.phone,
      email: draft.email,
      ubigeoCode: draft.ubigeoCode,
      address: draft.address,
      ...(draft.photoUri !== undefined ? { photoUri: draft.photoUri } : {}),
      ...(draft.isEditing !== undefined ? { isEditing: draft.isEditing } : {}),
      ...(draft.editingId !== undefined ? { editingId: draft.editingId } : {}),
      savedAt: new Date().toISOString(),
    };
    await setStoredValue(SUPPLIER_DRAFT_KEY, payload);
  },

  /**
   * Elimina el borrador tras guardar con éxito o descarte explícito.
   */
  async clearSupplierDraft(): Promise<void> {
    await removeStoredValue(SUPPLIER_DRAFT_KEY);
  },

  /**
   * Obtiene el mapa completo de fotos de proveedores guardadas en el dispositivo.
   */
  async getSupplierPhotosMap(): Promise<Record<string, string>> {
    return (await getStoredValue<Record<string, string>>(SUPPLIER_PHOTOS_KEY)) ?? {};
  },

  /**
   * Asocia una foto/documento capturado con un proveedor por su ID.
   */
  async saveSupplierPhoto(supplierId: string, photoUri: string): Promise<void> {
    const current = await this.getSupplierPhotosMap();
    const next = { ...current, [supplierId]: photoUri };
    await setStoredValue(SUPPLIER_PHOTOS_KEY, next);
  },

  /**
   * Elimina la foto asociada a un proveedor.
   */
  async deleteSupplierPhoto(supplierId: string): Promise<void> {
    const current = await this.getSupplierPhotosMap();
    const { [supplierId]: _removed, ...next } = current;
    await setStoredValue(SUPPLIER_PHOTOS_KEY, next);
  },
};
