import { getStoredValue, setStoredValue } from '@/utils/storage';
import { getCategories, getProducts } from '../products.service';
import { getPeople } from '../people.service';
import { getSuppliers } from '../suppliers.service';
import type { Category, Person, Product, Supplier } from '@/types';

const REPORT_STORAGE_KEYS = {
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
}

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

    try {
      products = await getProducts();
      await setStoredValue(REPORT_STORAGE_KEYS.PRODUCTS, products);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Product[]>(REPORT_STORAGE_KEYS.PRODUCTS);
      products = cached ?? [];
    }

    try {
      suppliers = await getSuppliers();
      await setStoredValue(REPORT_STORAGE_KEYS.SUPPLIERS, suppliers);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Supplier[]>(REPORT_STORAGE_KEYS.SUPPLIERS);
      suppliers = cached ?? [];
    }

    try {
      people = await getPeople();
      await setStoredValue(REPORT_STORAGE_KEYS.PEOPLE, people);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Person[]>(REPORT_STORAGE_KEYS.PEOPLE);
      people = cached ?? [];
    }

    try {
      categories = await getCategories();
      await setStoredValue(REPORT_STORAGE_KEYS.CATEGORIES, categories);
    } catch {
      isOffline = true;
      const cached = await getStoredValue<Category[]>(REPORT_STORAGE_KEYS.CATEGORIES);
      categories = cached ?? [];
    }

    const now = new Date().toISOString();
    if (!isOffline) {
      await setStoredValue(REPORT_STORAGE_KEYS.SYNC_TS, now);
    }
    const lastSyncDate = await getStoredValue<string>(REPORT_STORAGE_KEYS.SYNC_TS);

    return {
      products,
      suppliers,
      people,
      categories,
      isOffline,
      lastSyncDate,
    };
  },
};

export default DataSyncService;
