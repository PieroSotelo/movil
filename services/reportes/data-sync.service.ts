import { getStoredValue, setStoredValue } from '@/utils/storage';
import { getCategories, getProducts } from '../products.service';
import { getPeople } from '../people.service';
import { getSuppliers } from '../suppliers.service';
import type { Category, Person, Product, Supplier } from '@/types';

const STORAGE_KEYS = {
  PRODUCTS: '@los_queens_agro:cached_products',
  SUPPLIERS: '@los_queens_agro:suppliers_cache',
  PEOPLE: '@los_queens_agro:cached_people',
  CATEGORIES: '@los_queens_agro:cached_categories',
  SYNC_TS: '@los_queens_agro:last_sync_timestamp',
};

export interface ReportDataBundle {
  products: Product[];
  suppliers: Supplier[];
  people: Person[];
  categories: Category[];
  isOffline: boolean;
  lastSyncDate: string | null;
  // Aliases en español para retrocompatibilidad
  productos: Product[];
  proveedores: Supplier[];
  personas: Person[];
  categorias: Category[];
}

export type ReportesDataBundle = ReportDataBundle;

export const DataSyncService = {
  /**
   * Carga los datos reales directamente desde los servicios y endpoints del backend
   * (/api/products, /api/suppliers, /api/person, /api/categories).
   * Si la red o el servidor fallan, recurre a los datos reales previamente almacenados
   * en la caché local del dispositivo a través de utils/storage. No utiliza datos ficticios.
   */
  async loadAllReportData(): Promise<ReportDataBundle> {
    let products: Product[] = [];
    let suppliers: Supplier[] = [];
    let people: Person[] = [];
    let categories: Category[] = [];
    let isOffline = false;

    // 1. Cargar Productos desde el endpoint /api/products
    try {
      products = await getProducts();
      await setStoredValue(STORAGE_KEYS.PRODUCTS, products);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Product[]>(STORAGE_KEYS.PRODUCTS);
      products = cached ?? [];
    }

    // 2. Cargar Proveedores desde el endpoint /api/suppliers
    try {
      suppliers = await getSuppliers();
      await setStoredValue(STORAGE_KEYS.SUPPLIERS, suppliers);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Supplier[]>(STORAGE_KEYS.SUPPLIERS);
      suppliers = cached ?? [];
    }

    // 3. Cargar Personas desde el endpoint /api/person
    try {
      people = await getPeople();
      await setStoredValue(STORAGE_KEYS.PEOPLE, people);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Person[]>(STORAGE_KEYS.PEOPLE);
      people = cached ?? [];
    }

    // 4. Cargar Categorías desde el endpoint /api/categories
    try {
      categories = await getCategories();
      await setStoredValue(STORAGE_KEYS.CATEGORIES, categories);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Category[]>(STORAGE_KEYS.CATEGORIES);
      categories = cached ?? [];
    }

    const now = new Date().toISOString();
    if (!isOffline) {
      await setStoredValue(STORAGE_KEYS.SYNC_TS, now);
    }
    const lastSyncDate = await getStoredValue<string>(STORAGE_KEYS.SYNC_TS);

    return {
      products,
      suppliers,
      people,
      categories,
      isOffline,
      lastSyncDate,
      // Retrocompatibilidad
      productos: products,
      proveedores: suppliers,
      personas: people,
      categorias: categories,
    };
  },
};

export default DataSyncService;
