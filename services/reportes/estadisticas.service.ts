import type { Category, Person, Product, Supplier } from '@/types';

export interface ProductStats {
  totalRecords: number;
  active: number;
  inactive: number;
  available: number; // stock > threshold
  lowStock: number;   // 0 < stock <= threshold
  outOfStock: number; // stock === 0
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
    // Retrocompatibilidad
    categoria?: string;
    cantidad?: number;
    porcentaje?: number;
    valorTotal?: number;
  }[];
  byMediaUnit: {
    unit: string;
    count: number;
    percentage: number;
    // Retrocompatibilidad
    unidad?: string;
    cantidad?: number;
    porcentaje?: number;
  }[];
  // Retrocompatibilidad en español
  totalRegistros: number;
  activos: number;
  inactivos: number;
  disponibles: number;
  stockBajo: number;
  agotados: number;
  umbralStockBajo: number;
  valorTotalInventario: number;
  precioPromedio: number;
  productoMayorPrecio: Product | null;
  productoMayorStock: Product | null;
  porCategoria: {
    categoria: string;
    cantidad: number;
    porcentaje: number;
    valorTotal: number;
  }[];
  porUnidadMedida: {
    unidad: string;
    cantidad: number;
    porcentaje: number;
  }[];
}

export type EstadisticasProductos = ProductStats;

export interface SupplierStats {
  totalRecords: number;
  active: number;
  inactive: number;
  activityRate: number;
  withPhone: number;
  withEmail: number;
  withAddress: number;
  contactCompleteness: number; // % with phone and email
  byRegion: {
    region: string;
    count: number;
    percentage: number;
    // Retrocompatibilidad
    cantidad?: number;
    porcentaje?: number;
  }[];
  mostRecentSupplier: Supplier | null;
  // Retrocompatibilidad en español
  totalRegistros: number;
  activos: number;
  inactivos: number;
  tasaActividad: number;
  conTelefono: number;
  conEmail: number;
  conDireccion: number;
  completitudContacto: number;
  porRegion: {
    region: string;
    cantidad: number;
    porcentaje: number;
  }[];
  proveedorMasReciente: Supplier | null;
}

export type EstadisticasProveedores = SupplierStats;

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
    // Retrocompatibilidad
    rol?: string;
    nombreRol?: string;
    cantidad?: number;
    porcentaje?: number;
  }[];
  byDocumentType: {
    documentType: string;
    count: number;
    percentage: number;
    // Retrocompatibilidad
    tipo?: string;
    cantidad?: number;
    porcentaje?: number;
  }[];
  // Retrocompatibilidad en español
  totalRegistros: number;
  activos: number;
  inactivos: number;
  tasaActividad: number;
  administradores: number;
  clientes: number;
  conDni: number;
  conCe: number;
  conTelefono: number;
  conEmail: number;
  porRol: {
    rol: string;
    nombreRol: string;
    cantidad: number;
    porcentaje: number;
  }[];
  porTipoDocumento: {
    tipo: string;
    cantidad: number;
    porcentaje: number;
  }[];
}

export type EstadisticasPersonas = PersonStats;

export interface ConsolidatedStats {
  totalEntities: number;
  products: ProductStats;
  suppliers: SupplierStats;
  people: PersonStats;
  executiveSummary: {
    indicator: string;
    value: string;
    status: 'normal' | 'alerta' | 'exito';
  }[];
  // Retrocompatibilidad en español
  totalEntidades: number;
  productos: ProductStats;
  proveedores: SupplierStats;
  personas: PersonStats;
  resumenEjecutivo: {
    indicador: string;
    valor: string;
    estado: 'normal' | 'alerta' | 'exito';
  }[];
}

export type EstadisticasConsolidadas = ConsolidatedStats;

/**
 * Mapeo de prefijos de ubigeo (códigos de 2 dígitos a regiones del Perú)
 */
const DEPARTAMENTOS_PERU: Record<string, string> = {
  '01': 'Amazonas',
  '02': 'Áncash',
  '03': 'Apurímac',
  '04': 'Arequipa',
  '05': 'Ayacucho',
  '06': 'Cajamarca',
  '07': 'Callao',
  '08': 'Cusco',
  '09': 'Huancavelica',
  '10': 'Huánuco',
  '11': 'Ica',
  '12': 'Junín',
  '13': 'La Libertad',
  '14': 'Lambayeque',
  '15': 'Lima',
  '16': 'Loreto',
  '17': 'Madre de Dios',
  '18': 'Moquegua',
  '19': 'Pasco',
  '20': 'Piura',
  '21': 'Puno',
  '22': 'San Martín',
  '23': 'Tacna',
  '24': 'Tumbes',
  '25': 'Ucayali',
};

/**
 * Calculates statistical metrics for Products (English declaration)
 */
export function calculateProductStats(
  products: Product[],
  categories: Category[] = [],
  lowStockThreshold: number = 5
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
      // Retrocompatibilidad
      totalRegistros: 0,
      activos: 0,
      inactivos: 0,
      disponibles: 0,
      stockBajo: 0,
      agotados: 0,
      umbralStockBajo: lowStockThreshold,
      valorTotalInventario: 0,
      precioPromedio: 0,
      productoMayorPrecio: null,
      productoMayorStock: null,
      porCategoria: [],
      porUnidadMedida: [],
    };
  }

  const catMap = new Map<string, string>();
  categories.forEach((c) => {
    if (c.id && c.name) catMap.set(c.id, c.name);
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
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General / Agrícola';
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
      categoria: category,
      cantidad: info.count,
      porcentaje: Math.round((info.count / total) * 100),
      valorTotal: info.totalValue,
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
      unidad: unit,
      cantidad: count,
      porcentaje: Math.round((count / total) * 100),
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
    // Retrocompatibilidad
    totalRegistros: total,
    activos: active,
    inactivos: inactive,
    disponibles: available,
    stockBajo: lowStock,
    agotados: outOfStock,
    umbralStockBajo: lowStockThreshold,
    valorTotalInventario: totalInventoryValue,
    precioPromedio: averagePrice,
    productoMayorPrecio: highestPricedProduct,
    productoMayorStock: highestStockProduct,
    porCategoria: byCategory as any,
    porUnidadMedida: byMediaUnit as any,
  };
}

export const calcularEstadisticasProductos = calculateProductStats;

/**
 * Calculates statistical metrics for Suppliers (English declaration)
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
      totalRegistros: 0,
      activos: 0,
      inactivos: 0,
      tasaActividad: 0,
      conTelefono: 0,
      conEmail: 0,
      conDireccion: 0,
      completitudContacto: 0,
      porRegion: [],
      proveedorMasReciente: null,
    };
  }

  const active = suppliers.filter((p) => p.state === 'A').length;
  const inactive = suppliers.filter((p) => p.state !== 'A').length;
  const activityRate = Math.round((active / total) * 100);

  const withPhone = suppliers.filter((p) => !!p.phone && p.phone.trim().length > 0).length;
  const withEmail = suppliers.filter((p) => !!p.email && p.email.trim().length > 0).length;
  const withAddress = suppliers.filter((p) => !!p.address && p.address.trim().length > 0).length;
  const withBoth = suppliers.filter((p) => !!p.phone && !!p.email).length;
  const contactCompleteness = Math.round((withBoth / total) * 100);

  const regionCounts = suppliers.reduce<Record<string, number>>((acc, p) => {
    const prefix = (p.ubigeoCode || '').slice(0, 2);
    const region = DEPARTAMENTOS_PERU[prefix] || (p.ubigeoCode ? `Ubigeo ${p.ubigeoCode}` : 'Sin ubigeo');
    acc[region] = (acc[region] || 0) + 1;
    return acc;
  }, {});

  const byRegion = Object.entries(regionCounts)
    .map(([region, count]) => ({
      region,
      count,
      percentage: Math.round((count / total) * 100),
      cantidad: count,
      porcentaje: Math.round((count / total) * 100),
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
    totalRegistros: total,
    activos: active,
    inactivos: inactive,
    tasaActividad: activityRate,
    conTelefono: withPhone,
    conEmail: withEmail,
    conDireccion: withAddress,
    completitudContacto: contactCompleteness,
    porRegion: byRegion as any,
    proveedorMasReciente: mostRecentSupplier,
  };
}

export const calcularEstadisticasProveedores = calculateSupplierStats;

/**
 * Calculates statistical metrics for People (English declaration)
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
      totalRegistros: 0,
      activos: 0,
      inactivos: 0,
      tasaActividad: 0,
      administradores: 0,
      clientes: 0,
      conDni: 0,
      conCe: 0,
      conTelefono: 0,
      conEmail: 0,
      porRol: [],
      porTipoDocumento: [],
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
      rol: 'CLI',
      nombreRol: 'Clientes Agrícolas',
      cantidad: clients,
      porcentaje: Math.round((clients / total) * 100),
    },
    {
      role: 'ADM',
      roleName: 'Administradores',
      count: administrators,
      percentage: Math.round((administrators / total) * 100),
      rol: 'ADM',
      nombreRol: 'Administradores',
      cantidad: administrators,
      porcentaje: Math.round((administrators / total) * 100),
    },
  ].sort((a, b) => b.count - a.count);

  const byDocumentType = [
    {
      documentType: 'DNI',
      count: withDni,
      percentage: Math.round((withDni / total) * 100),
      tipo: 'DNI',
      cantidad: withDni,
      porcentaje: Math.round((withDni / total) * 100),
    },
    {
      documentType: 'CE',
      count: withCe,
      percentage: Math.round((withCe / total) * 100),
      tipo: 'CE',
      cantidad: withCe,
      porcentaje: Math.round((withCe / total) * 100),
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
    totalRegistros: total,
    activos: active,
    inactivos: inactive,
    tasaActividad: activityRate,
    administradores: administrators,
    clientes: clients,
    conDni: withDni,
    conCe: withCe,
    conTelefono: withPhone,
    conEmail: withEmail,
    porRol: byRole as any,
    porTipoDocumento: byDocumentType as any,
  };
}

export const calcularEstadisticasPersonas = calculatePersonStats;

/**
 * Calculates consolidated executive summary for all master entities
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
      status: productStats.totalInventoryValue > 0 ? ('exito' as const) : ('alerta' as const),
      indicador: 'Valor Financiero de Inventario',
      valor: `S/ ${productStats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      estado: productStats.totalInventoryValue > 0 ? ('exito' as const) : ('alerta' as const),
    },
    {
      indicator: 'Catálogo de Productos',
      value: `${productStats.totalRecords} ítems (${productStats.available} disponibles, ${productStats.lowStock} bajo stock, ${productStats.outOfStock} agotados)`,
      status: productStats.outOfStock > 0 ? ('alerta' as const) : ('normal' as const),
      indicador: 'Catálogo de Productos',
      valor: `${productStats.totalRecords} ítems (${productStats.available} disponibles, ${productStats.lowStock} bajo stock, ${productStats.outOfStock} agotados)`,
      estado: productStats.outOfStock > 0 ? ('alerta' as const) : ('normal' as const),
    },
    {
      indicator: 'Red de Proveedores Homologados',
      value: `${supplierStats.active} de ${supplierStats.totalRecords} activos (${supplierStats.activityRate}% operativos)`,
      status: supplierStats.activityRate >= 75 ? ('exito' as const) : ('normal' as const),
      indicador: 'Red de Proveedores Homologados',
      valor: `${supplierStats.active} de ${supplierStats.totalRecords} activos (${supplierStats.activityRate}% operativos)`,
      estado: supplierStats.activityRate >= 75 ? ('exito' as const) : ('normal' as const),
    },
    {
      indicator: 'Usuarios y Clientes Registrados',
      value: `${personStats.totalRecords} usuarios (${personStats.clients} clientes, ${personStats.administrators} administradores)`,
      status: 'normal' as const,
      indicador: 'Usuarios y Clientes Registrados',
      valor: `${personStats.totalRecords} usuarios (${personStats.clients} clientes, ${personStats.administrators} administradores)`,
      estado: 'normal' as const,
    },
  ];

  return {
    totalEntities,
    products: productStats,
    suppliers: supplierStats,
    people: personStats,
    executiveSummary,
    totalEntidades: totalEntities,
    productos: productStats,
    proveedores: supplierStats,
    personas: personStats,
    resumenEjecutivo: executiveSummary as any,
  };
}

export const calcularEstadisticasConsolidadas = calculateConsolidatedStats;
