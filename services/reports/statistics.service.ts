import { LOW_STOCK_THRESHOLD, PERU_DEPARTMENTS_BY_UBIGEO_PREFIX } from '@/constants/config';
import type { Category, Person, Product, Supplier } from '@/types';

export interface ProductStats {
  totalRecords: number;
  active: number;
  inactive: number;
  available: number;
  lowStock: number;
  outOfStock: number;
  lowStockThreshold: number;
  totalInventoryValue: number;
  averagePrice: number;
  highestPricedProduct: Product | null;
  highestStockProduct: Product | null;
  byCategory: {
    category: string;
    count: number;
    percentage: number;
    totalValue: number;
  }[];
  byMediaUnit: {
    unit: string;
    count: number;
    percentage: number;
  }[];
}

export interface SupplierStats {
  totalRecords: number;
  active: number;
  inactive: number;
  activityRate: number;
  withPhone: number;
  withEmail: number;
  withAddress: number;
  contactCompleteness: number;
  byRegion: {
    region: string;
    count: number;
    percentage: number;
  }[];
  mostRecentSupplier: Supplier | null;
}

export interface PersonStats {
  totalRecords: number;
  active: number;
  inactive: number;
  activityRate: number;
  administrators: number;
  clients: number;
  withDni: number;
  withCe: number;
  withPhone: number;
  withEmail: number;
  byRole: {
    role: string;
    roleName: string;
    count: number;
    percentage: number;
  }[];
  byDocumentType: {
    documentType: string;
    count: number;
    percentage: number;
  }[];
}

export interface ConsolidatedStats {
  totalEntities: number;
  products: ProductStats;
  suppliers: SupplierStats;
  people: PersonStats;
  executiveSummary: {
    indicator: string;
    value: string;
    status: 'normal' | 'alert' | 'success';
  }[];
}

/**
 * Calculates statistical metrics for Products.
 */
export function calculateProductStats(
  products: Product[],
  categories: Category[] = [],
  lowStockThreshold: number = LOW_STOCK_THRESHOLD
): ProductStats {
  const total = products.length;
  if (total === 0) {
    return {
      totalRecords: 0,
      active: 0,
      inactive: 0,
      available: 0,
      lowStock: 0,
      outOfStock: 0,
      lowStockThreshold,
      totalInventoryValue: 0,
      averagePrice: 0,
      highestPricedProduct: null,
      highestStockProduct: null,
      byCategory: [],
      byMediaUnit: [],
    };
  }

  const categoryMap = new Map<string, string>();
  categories.forEach((c) => {
    if (c.id && c.name) categoryMap.set(c.id, c.name);
  });

  const active = products.filter((p) => p.state === 'A').length;
  const inactive = products.filter((p) => p.state !== 'A').length;

  const available = products.filter((p) => (Number(p.quantity) || 0) > lowStockThreshold).length;
  const lowStock = products.filter((p) => {
    const q = Number(p.quantity) || 0;
    return q > 0 && q <= lowStockThreshold;
  }).length;
  const outOfStock = products.filter((p) => (Number(p.quantity) || 0) <= 0).length;

  const totalInventoryValue = products.reduce((sum, p) => {
    const price = Number(p.unitPrice) || 0;
    const qty = Number(p.quantity) || 0;
    return sum + price * qty;
  }, 0);

  const priceSum = products.reduce((sum, p) => sum + (Number(p.unitPrice) || 0), 0);
  const averagePrice = total > 0 ? priceSum / total : 0;

  const highestPricedProduct = [...products].sort((a, b) => (Number(b.unitPrice) || 0) - (Number(a.unitPrice) || 0))[0] || null;
  const highestStockProduct = [...products].sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0))[0] || null;

  const categoryCounts = products.reduce<Record<string, { count: number; totalValue: number }>>((acc, p) => {
    const catName = (p.categoryId && categoryMap.get(p.categoryId)) || p.categoryId || 'General / Agrícola';
    if (!acc[catName]) acc[catName] = { count: 0, totalValue: 0 };
    acc[catName].count += 1;
    acc[catName].totalValue += (Number(p.unitPrice) || 0) * (Number(p.quantity) || 0);
    return acc;
  }, {});

  const byCategory = Object.entries(categoryCounts)
    .map(([category, info]) => ({
      category,
      count: info.count,
      percentage: Math.round((info.count / total) * 100),
      totalValue: info.totalValue,
    }))
    .sort((a, b) => b.count - a.count);

  const unitCounts = products.reduce<Record<string, number>>((acc, p) => {
    const unit = p.mediaUnit || 'Sin unidad';
    acc[unit] = (acc[unit] || 0) + 1;
    return acc;
  }, {});

  const byMediaUnit = Object.entries(unitCounts)
    .map(([unit, count]) => ({
      unit,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalRecords: total,
    active,
    inactive,
    available,
    lowStock,
    outOfStock,
    lowStockThreshold,
    totalInventoryValue,
    averagePrice,
    highestPricedProduct,
    highestStockProduct,
    byCategory,
    byMediaUnit,
  };
}

/**
 * Calculates statistical metrics for Suppliers.
 */
export function calculateSupplierStats(suppliers: Supplier[]): SupplierStats {
  const total = suppliers.length;
  if (total === 0) {
    return {
      totalRecords: 0,
      active: 0,
      inactive: 0,
      activityRate: 0,
      withPhone: 0,
      withEmail: 0,
      withAddress: 0,
      contactCompleteness: 0,
      byRegion: [],
      mostRecentSupplier: null,
    };
  }

  const active = suppliers.filter((s) => s.state === 'A').length;
  const inactive = suppliers.filter((s) => s.state !== 'A').length;
  const activityRate = Math.round((active / total) * 100);

  const withPhone = suppliers.filter((s) => !!s.phone && s.phone.trim().length > 0).length;
  const withEmail = suppliers.filter((s) => !!s.email && s.email.trim().length > 0).length;
  const withAddress = suppliers.filter((s) => !!s.address && s.address.trim().length > 0).length;
  const withBoth = suppliers.filter((s) => !!s.phone && !!s.email).length;
  const contactCompleteness = Math.round((withBoth / total) * 100);

  const regionCounts = suppliers.reduce<Record<string, number>>((acc, s) => {
    const prefix = (s.ubigeoCode || '').slice(0, 2);
    const region = PERU_DEPARTMENTS_BY_UBIGEO_PREFIX[prefix] || (s.ubigeoCode ? `Ubigeo ${s.ubigeoCode}` : 'Sin ubigeo');
    acc[region] = (acc[region] || 0) + 1;
    return acc;
  }, {});

  const byRegion = Object.entries(regionCounts)
    .map(([region, count]) => ({
      region,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const mostRecentSupplier = [...suppliers].sort((a, b) => {
    const dateA = a.createdDate ? new Date(a.createdDate).getTime() : 0;
    const dateB = b.createdDate ? new Date(b.createdDate).getTime() : 0;
    return dateB - dateA;
  })[0] || null;

  return {
    totalRecords: total,
    active,
    inactive,
    activityRate,
    withPhone,
    withEmail,
    withAddress,
    contactCompleteness,
    byRegion,
    mostRecentSupplier,
  };
}

/**
 * Calculates statistical metrics for People.
 */
export function calculatePersonStats(people: Person[]): PersonStats {
  const total = people.length;
  if (total === 0) {
    return {
      totalRecords: 0,
      active: 0,
      inactive: 0,
      activityRate: 0,
      administrators: 0,
      clients: 0,
      withDni: 0,
      withCe: 0,
      withPhone: 0,
      withEmail: 0,
      byRole: [],
      byDocumentType: [],
    };
  }

  const active = people.filter((p) => p.state === 'A').length;
  const inactive = people.filter((p) => p.state !== 'A').length;
  const activityRate = Math.round((active / total) * 100);

  const administrators = people.filter((p) => (p.role || '').toUpperCase().startsWith('ADM')).length;
  const clients = people.filter((p) => (p.role || '').toUpperCase() === 'CLI' || !(p.role || '').toUpperCase().startsWith('ADM')).length;

  const withDni = people.filter((p) => (p.documentType || '').toUpperCase() === 'DNI').length;
  const withCe = people.filter((p) => (p.documentType || '').toUpperCase() === 'CE').length;

  const withPhone = people.filter((p) => !!p.phone && p.phone.trim().length > 0).length;
  const withEmail = people.filter((p) => !!p.email && p.email.trim().length > 0).length;

  const byRole = [
    {
      role: 'CLI',
      roleName: 'Clientes Agrícolas',
      count: clients,
      percentage: Math.round((clients / total) * 100),
    },
    {
      role: 'ADM',
      roleName: 'Administradores',
      count: administrators,
      percentage: Math.round((administrators / total) * 100),
    },
  ].sort((a, b) => b.count - a.count);

  const byDocumentType = [
    {
      documentType: 'DNI',
      count: withDni,
      percentage: Math.round((withDni / total) * 100),
    },
    {
      documentType: 'CE',
      count: withCe,
      percentage: Math.round((withCe / total) * 100),
    },
  ];

  return {
    totalRecords: total,
    active,
    inactive,
    activityRate,
    administrators,
    clients,
    withDni,
    withCe,
    withPhone,
    withEmail,
    byRole,
    byDocumentType,
  };
}

/**
 * Calculates consolidated executive summary for all master entities.
 */
export function calculateConsolidatedStats(
  products: Product[],
  suppliers: Supplier[],
  people: Person[],
  categories: Category[] = []
): ConsolidatedStats {
  const productStats = calculateProductStats(products, categories);
  const supplierStats = calculateSupplierStats(suppliers);
  const personStats = calculatePersonStats(people);

  const totalEntities = productStats.totalRecords + supplierStats.totalRecords + personStats.totalRecords;

  const executiveSummary = [
    {
      indicator: 'Valor Financiero de Inventario',
      value: `S/ ${productStats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      status: productStats.totalInventoryValue > 0 ? ('success' as const) : ('alert' as const),
    },
    {
      indicator: 'Catálogo de Productos',
      value: `${productStats.totalRecords} ítems (${productStats.available} disponibles, ${productStats.lowStock} bajo stock, ${productStats.outOfStock} agotados)`,
      status: productStats.outOfStock > 0 ? ('alert' as const) : ('normal' as const),
    },
    {
      indicator: 'Red de Proveedores Homologados',
      value: `${supplierStats.active} de ${supplierStats.totalRecords} activos (${supplierStats.activityRate}% operativos)`,
      status: supplierStats.activityRate >= 75 ? ('success' as const) : ('normal' as const),
    },
    {
      indicator: 'Usuarios y Clientes Registrados',
      value: `${personStats.totalRecords} usuarios (${personStats.clients} clientes, ${personStats.administrators} administradores)`,
      status: 'normal' as const,
    },
  ];

  return {
    totalEntities,
    products: productStats,
    suppliers: supplierStats,
    people: personStats,
    executiveSummary,
  };
}
