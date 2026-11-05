import AsyncStorage from '@react-native-async-storage/async-storage';
import { Supplier } from './index';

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

export const SupplierLocalService = {
  /**
   * Obtiene la lista de proveedores guardada en caché local.
   */
  async getCachedSuppliers(): Promise<{ suppliers: Supplier[]; savedAt: string | null } | null> {
    try {
      const json = await AsyncStorage.getItem(SUPPLIERS_CACHE_KEY);
      if (!json) return null;
      const suppliers = JSON.parse(json) as Supplier[];
      const savedAt = await AsyncStorage.getItem(SUPPLIERS_CACHE_TIMESTAMP_KEY);
      return { suppliers, savedAt };
    } catch {
      return null;
    }
  },

  /**
   * Guarda la lista de proveedores en caché para navegación offline.
   */
  async setCachedSuppliers(suppliers: Supplier[]): Promise<void> {
    try {
      await AsyncStorage.setItem(SUPPLIERS_CACHE_KEY, JSON.stringify(suppliers));
      await AsyncStorage.setItem(SUPPLIERS_CACHE_TIMESTAMP_KEY, new Date().toISOString());
    } catch {
      // Manejo silencioso en caso de límite de almacenamiento
    }
  },

  /**
   * Obtiene el borrador no guardado del formulario de proveedor.
   */
  async getSupplierDraft(): Promise<SupplierDraft | null> {
    try {
      const json = await AsyncStorage.getItem(SUPPLIER_DRAFT_KEY);
      return json ? (JSON.parse(json) as SupplierDraft) : null;
    } catch {
      return null;
    }
  },

  /**
   * Guarda automáticamente el borrador mientras el usuario llena el formulario.
   */
  async saveSupplierDraft(draft: Omit<SupplierDraft, 'savedAt'>): Promise<void> {
    try {
      const payload: SupplierDraft = {
        ...draft,
        savedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(SUPPLIER_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignorar fallo de almacenamiento
    }
  },

  /**
   * Elimina el borrador tras guardar con éxito o descarte explícito.
   */
  async clearSupplierDraft(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SUPPLIER_DRAFT_KEY);
    } catch {
      // Ignorar fallo
    }
  },

  /**
   * Obtiene el mapa completo de fotos de proveedores guardadas en el dispositivo.
   */
  async getSupplierPhotosMap(): Promise<Record<string, string>> {
    try {
      const json = await AsyncStorage.getItem(SUPPLIER_PHOTOS_KEY);
      return json ? (JSON.parse(json) as Record<string, string>) : {};
    } catch {
      return {};
    }
  },

  /**
   * Asocia una foto/documento capturado con un proveedor por su ID.
   */
  async saveSupplierPhoto(supplierId: string, photoUri: string): Promise<void> {
    try {
      const current = await this.getSupplierPhotosMap();
      current[supplierId] = photoUri;
      await AsyncStorage.setItem(SUPPLIER_PHOTOS_KEY, JSON.stringify(current));
    } catch {
      // Ignorar fallo
    }
  },

  /**
   * Elimina la foto asociada a un proveedor.
   */
  async deleteSupplierPhoto(supplierId: string): Promise<void> {
    try {
      const current = await this.getSupplierPhotosMap();
      delete current[supplierId];
      await AsyncStorage.setItem(SUPPLIER_PHOTOS_KEY, JSON.stringify(current));
    } catch {
      // Ignorar fallo
    }
  },
};

