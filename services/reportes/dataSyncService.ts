import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Category,
  getCategories,
  getPeople,
  getProducts,
  getSuppliers,
  Person,
  Product,
  Supplier,
} from '../index';

const STORAGE_KEYS = {
  PRODUCTS: '@los_queens_agro:cached_products',
  SUPPLIERS: '@los_queens_agro:suppliers_cache',
  PEOPLE: '@los_queens_agro:cached_people',
  CATEGORIES: '@los_queens_agro:cached_categories',
  SYNC_TS: '@los_queens_agro:last_sync_timestamp',
};

export interface ReportesDataBundle {
  productos: Product[];
  proveedores: Supplier[];
  personas: Person[];
  categorias: Category[];
  isOffline: boolean;
  lastSyncDate: string | null;
}

export const DataSyncService = {
  /**
   * Carga los datos reales directamente desde los servicios y endpoints del backend
   * (/api/products, /api/suppliers, /api/person, /api/categories).
   * Si la red o el servidor fallan, recurre a los datos reales previamente almacenados
   * en la caché local del dispositivo. No utiliza datos ficticios.
   */
  async loadAllReportData(): Promise<ReportesDataBundle> {
    let productos: Product[] = [];
    let proveedores: Supplier[] = [];
    let personas: Person[] = [];
    let categorias: Category[] = [];
    let isOffline = false;

    // 1. Cargar Productos desde el endpoint /api/products
    try {
      productos = await getProducts();
      await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(productos));
    } catch {
      isOffline = true;
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS);
      productos = cached ? (JSON.parse(cached) as Product[]) : [];
    }

    // 2. Cargar Proveedores desde el endpoint /api/suppliers
    try {
      proveedores = await getSuppliers();
      await AsyncStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(proveedores));
    } catch {
      isOffline = true;
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.SUPPLIERS);
      proveedores = cached ? (JSON.parse(cached) as Supplier[]) : [];
    }

    // 3. Cargar Personas desde el endpoint /api/person
    try {
      personas = await getPeople();
      await AsyncStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(personas));
    } catch {
      isOffline = true;
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.PEOPLE);
      personas = cached ? (JSON.parse(cached) as Person[]) : [];
    }

    // 4. Cargar Categorías desde el endpoint /api/categories
    try {
      categorias = await getCategories();
      await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categorias));
    } catch {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
      categorias = cached ? (JSON.parse(cached) as Category[]) : [];
    }

    const now = new Date().toISOString();
    if (!isOffline) {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_TS, now);
    }
    const lastSyncDate = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_TS);

    return {
      productos,
      proveedores,
      personas,
      categorias,
      isOffline,
      lastSyncDate,
    };
  },
};
