import { Category, Person, Product, Supplier } from '../index';

export interface EstadisticasProductos {
  totalRegistros: number;
  activos: number;
  inactivos: number;
  disponibles: number; // stock > umbral
  stockBajo: number;   // 0 < stock <= umbral
  agotados: number;    // stock === 0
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

export interface EstadisticasProveedores {
  totalRegistros: number;
  activos: number;
  inactivos: number;
  tasaActividad: number;
  conTelefono: number;
  conEmail: number;
  conDireccion: number;
  completitudContacto: number; // % con telefono y email
  porRegion: {
    region: string;
    cantidad: number;
    porcentaje: number;
  }[];
  proveedorMasReciente: Supplier | null;
}

export interface EstadisticasPersonas {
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

export interface EstadisticasConsolidadas {
  totalEntidades: number;
  productos: EstadisticasProductos;
  proveedores: EstadisticasProveedores;
  personas: EstadisticasPersonas;
  resumenEjecutivo: {
    indicador: string;
    valor: string;
    estado: 'normal' | 'alerta' | 'exito';
  }[];
}

/**
 * Calcula todas las métricas estadísticas para Productos
 */
export function calcularEstadisticasProductos(
  productos: Product[],
  categorias: Category[] = [],
  umbralStockBajo: number = 5
): EstadisticasProductos {
  const total = productos.length;
  if (total === 0) {
    return {
      totalRegistros: 0,
      activos: 0,
      inactivos: 0,
      disponibles: 0,
      stockBajo: 0,
      agotados: 0,
      umbralStockBajo,
      valorTotalInventario: 0,
      precioPromedio: 0,
      productoMayorPrecio: null,
      productoMayorStock: null,
      porCategoria: [],
      porUnidadMedida: [],
    };
  }

  const catMap = new Map<string, string>();
  categorias.forEach((c) => {
    if (c.id && c.name) catMap.set(c.id, c.name);
  });

  const activos = productos.filter((p) => p.state === 'A').length;
  const inactivos = productos.filter((p) => p.state !== 'A').length;

  const disponibles = productos.filter((p) => (Number(p.quantity) || 0) > umbralStockBajo).length;
  const stockBajo = productos.filter((p) => {
    const q = Number(p.quantity) || 0;
    return q > 0 && q <= umbralStockBajo;
  }).length;
  const agotados = productos.filter((p) => (Number(p.quantity) || 0) <= 0).length;

  const valorTotalInventario = productos.reduce((sum, p) => {
    const precio = Number(p.unitPrice) || 0;
    const cant = Number(p.quantity) || 0;
    return sum + (precio * cant);
  }, 0);

  const sumaPrecios = productos.reduce((sum, p) => sum + (Number(p.unitPrice) || 0), 0);
  const precioPromedio = total > 0 ? sumaPrecios / total : 0;

  const productoMayorPrecio = [...productos].sort((a, b) => (Number(b.unitPrice) || 0) - (Number(a.unitPrice) || 0))[0] || null;
  const productoMayorStock = [...productos].sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0))[0] || null;

  // Agrupación por categoría
  const conteoCat = productos.reduce<Record<string, { cantidad: number; valor: number }>>((acc, p) => {
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General / Agrícola';
    if (!acc[catName]) acc[catName] = { cantidad: 0, valor: 0 };
    acc[catName].cantidad += 1;
    acc[catName].valor += (Number(p.unitPrice) || 0) * (Number(p.quantity) || 0);
    return acc;
  }, {});

  const porCategoria = Object.entries(conteoCat)
    .map(([categoria, info]) => ({
      categoria,
      cantidad: info.cantidad,
      porcentaje: Math.round((info.cantidad / total) * 100),
      valorTotal: info.valor,
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  // Agrupación por unidad de medida
  const conteoUnidades = productos.reduce<Record<string, number>>((acc, p) => {
    const unit = p.mediaUnit || 'Sin unidad';
    acc[unit] = (acc[unit] || 0) + 1;
    return acc;
  }, {});

  const porUnidadMedida = Object.entries(conteoUnidades)
    .map(([unidad, cantidad]) => ({
      unidad,
      cantidad,
      porcentaje: Math.round((cantidad / total) * 100),
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  return {
    totalRegistros: total,
    activos,
    inactivos,
    disponibles,
    stockBajo,
    agotados,
    umbralStockBajo,
    valorTotalInventario,
    precioPromedio,
    productoMayorPrecio,
    productoMayorStock,
    porCategoria,
    porUnidadMedida,
  };
}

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
 * Calcula todas las métricas estadísticas para Proveedores
 */
export function calcularEstadisticasProveedores(proveedores: Supplier[]): EstadisticasProveedores {
  const total = proveedores.length;
  if (total === 0) {
    return {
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

  const activos = proveedores.filter((p) => p.state === 'A').length;
  const inactivos = proveedores.filter((p) => p.state !== 'A').length;
  const tasaActividad = Math.round((activos / total) * 100);

  const conTelefono = proveedores.filter((p) => !!p.phone && p.phone.trim().length > 0).length;
  const conEmail = proveedores.filter((p) => !!p.email && p.email.trim().length > 0).length;
  const conDireccion = proveedores.filter((p) => !!p.address && p.address.trim().length > 0).length;
  const conAmbos = proveedores.filter((p) => !!p.phone && !!p.email).length;
  const completitudContacto = Math.round((conAmbos / total) * 100);

  // Agrupación por Región / Ubigeo
  const conteoRegiones = proveedores.reduce<Record<string, number>>((acc, p) => {
    const prefijo = (p.ubigeoCode || '').slice(0, 2);
    const region = DEPARTAMENTOS_PERU[prefijo] || (p.ubigeoCode ? `Ubigeo ${p.ubigeoCode}` : 'Sin ubigeo');
    acc[region] = (acc[region] || 0) + 1;
    return acc;
  }, {});

  const porRegion = Object.entries(conteoRegiones)
    .map(([region, cantidad]) => ({
      region,
      cantidad,
      porcentaje: Math.round((cantidad / total) * 100),
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  const proveedorMasReciente = [...proveedores].sort((a, b) => {
    const dateA = a.createdDate ? new Date(a.createdDate).getTime() : 0;
    const dateB = b.createdDate ? new Date(b.createdDate).getTime() : 0;
    return dateB - dateA;
  })[0] || null;

  return {
    totalRegistros: total,
    activos,
    inactivos,
    tasaActividad,
    conTelefono,
    conEmail,
    conDireccion,
    completitudContacto,
    porRegion,
    proveedorMasReciente,
  };
}

/**
 * Calcula todas las métricas estadísticas para Personas
 */
export function calcularEstadisticasPersonas(personas: Person[]): EstadisticasPersonas {
  const total = personas.length;
  if (total === 0) {
    return {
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

  const activos = personas.filter((p) => p.state === 'A').length;
  const inactivos = personas.filter((p) => p.state !== 'A').length;
  const tasaActividad = Math.round((activos / total) * 100);

  const administradores = personas.filter((p) => (p.role || '').toUpperCase() === 'ADM').length;
  const clientes = personas.filter((p) => (p.role || '').toUpperCase() === 'CLI').length;

  const conDni = personas.filter((p) => (p.documentType || '').toUpperCase() === 'DNI').length;
  const conCe = personas.filter((p) => (p.documentType || '').toUpperCase() === 'CE').length;

  const conTelefono = personas.filter((p) => !!p.phone && p.phone.trim().length > 0).length;
  const conEmail = personas.filter((p) => !!p.email && p.email.trim().length > 0).length;

  const porRol = [
    {
      rol: 'CLI',
      nombreRol: 'Clientes Agrícolas',
      cantidad: clientes,
      porcentaje: Math.round((clientes / total) * 100),
    },
    {
      rol: 'ADM',
      nombreRol: 'Administradores',
      cantidad: administradores,
      porcentaje: Math.round((administradores / total) * 100),
    },
  ].sort((a, b) => b.cantidad - a.cantidad);

  const porTipoDocumento = [
    {
      tipo: 'DNI',
      cantidad: conDni,
      porcentaje: Math.round((conDni / total) * 100),
    },
    {
      tipo: 'CE',
      cantidad: conCe,
      porcentaje: Math.round((conCe / total) * 100),
    },
  ];

  return {
    totalRegistros: total,
    activos,
    inactivos,
    tasaActividad,
    administradores,
    clientes,
    conDni,
    conCe,
    conTelefono,
    conEmail,
    porRol,
    porTipoDocumento,
  };
}

/**
 * Calcula el resumen consolidado de las tres entidades
 */
export function calcularEstadisticasConsolidadas(
  productos: Product[],
  proveedores: Supplier[],
  personas: Person[],
  categorias: Category[] = []
): EstadisticasConsolidadas {
  const statsProd = calcularEstadisticasProductos(productos, categorias);
  const statsProv = calcularEstadisticasProveedores(proveedores);
  const statsPers = calcularEstadisticasPersonas(personas);

  const totalEntidades = statsProd.totalRegistros + statsProv.totalRegistros + statsPers.totalRegistros;

  const resumenEjecutivo = [
    {
      indicador: 'Valor Financiero de Inventario',
      valor: `S/ ${statsProd.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      estado: statsProd.valorTotalInventario > 0 ? ('exito' as const) : ('alerta' as const),
    },
    {
      indicador: 'Catálogo de Productos',
      valor: `${statsProd.totalRegistros} ítems (${statsProd.disponibles} disponibles, ${statsProd.stockBajo} bajo stock, ${statsProd.agotados} agotados)`,
      estado: statsProd.agotados > 0 ? ('alerta' as const) : ('normal' as const),
    },
    {
      indicador: 'Red de Proveedores Homologados',
      valor: `${statsProv.activos} de ${statsProv.totalRegistros} activos (${statsProv.tasaActividad}% operativos)`,
      estado: statsProv.tasaActividad >= 75 ? ('exito' as const) : ('normal' as const),
    },
    {
      indicador: 'Usuarios y Clientes Registrados',
      valor: `${statsPers.totalRegistros} usuarios (${statsPers.clientes} clientes, ${statsPers.administradores} administradores)`,
      estado: 'normal' as const,
    },
  ];

  return {
    totalEntidades,
    productos: statsProd,
    proveedores: statsProv,
    personas: statsPers,
    resumenEjecutivo,
  };
}

