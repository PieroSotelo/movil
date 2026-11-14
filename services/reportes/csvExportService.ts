import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { Category, Person, Product, Supplier } from '../index';

function escaparCeldaCSV(valor: unknown): string {
  const texto = String(valor ?? '');
  if (texto.includes(',') || texto.includes('"') || texto.includes('\n') || texto.includes(';')) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

async function guardarYCompartirCSV(contenido: string, nombreArchivo: string): Promise<void> {
  const contenidoConBom = '\uFEFF' + contenido;

  if (Platform.OS === 'web') {
    const blob = new Blob([contenidoConBom], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nombreArchivo}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  const ruta = `${FileSystem.cacheDirectory}${nombreArchivo}.csv`;
  await FileSystem.writeAsStringAsync(ruta, contenidoConBom, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(ruta, {
      mimeType: 'text/csv',
      dialogTitle: `Exportar ${nombreArchivo}`,
      UTI: 'public.comma-separated-values-text',
    });
  }
}

/**
 * Exporta el reporte de PRODUCTOS en formato CSV
 */
export async function exportarReporteProductosCSV(
  productos: Product[],
  categorias: Category[] = []
): Promise<void> {
  if (!productos || productos.length === 0) {
    throw new Error('No hay productos disponibles para exportar a CSV.');
  }

  const catMap = new Map<string, string>();
  categorias.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });

  const encabezados = [
    'Codigo',
    'Producto',
    'Descripcion',
    'Categoria',
    'Unidad_Medida',
    'Precio_PEN',
    'Stock_Actual',
    'Valor_Total_PEN',
    'Fecha_Vencimiento',
    'Estado',
  ];

  const filas = productos.map((p) => {
    const precio = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General';

    return [
      p.id,
      p.name,
      p.description || '',
      catName,
      p.mediaUnit || '',
      precio.toFixed(2),
      stock,
      (precio * stock).toFixed(2),
      p.expirationDate ? p.expirationDate.slice(0, 10) : '',
      p.state === 'A' ? 'Activo' : 'Inactivo',
    ]
      .map(escaparCeldaCSV)
      .join(',');
  });

  const csv = [encabezados.join(','), ...filas].join('\n');
  await guardarYCompartirCSV(csv, `Reporte_Productos_${Date.now()}`);
}

/**
 * Exporta el reporte de PROVEEDORES en formato CSV
 */
export async function exportarReporteProveedoresCSV(proveedores: Supplier[]): Promise<void> {
  if (!proveedores || proveedores.length === 0) {
    throw new Error('No hay proveedores disponibles para exportar a CSV.');
  }

  const encabezados = [
    'Codigo',
    'Nombre_Comercial',
    'RUC',
    'Telefono',
    'Correo',
    'Ubigeo',
    'Direccion',
    'Estado',
  ];

  const filas = proveedores.map((p) => [
    p.id,
    p.commercialName,
    p.ruc,
    p.phone,
    p.email,
    p.ubigeoCode,
    p.address,
    p.state === 'A' ? 'Activo' : 'Inactivo',
  ].map(escaparCeldaCSV).join(','));

  const csv = [encabezados.join(','), ...filas].join('\n');
  await guardarYCompartirCSV(csv, `Reporte_Proveedores_${Date.now()}`);
}

/**
 * Exporta el reporte de PERSONAS en formato CSV
 */
export async function exportarReportePersonasCSV(personas: Person[]): Promise<void> {
  if (!personas || personas.length === 0) {
    throw new Error('No hay personas disponibles para exportar a CSV.');
  }

  const encabezados = [
    'Codigo',
    'Nombre',
    'Apellidos',
    'Tipo_Documento',
    'Numero_Documento',
    'Rol',
    'Telefono',
    'Correo',
    'Direccion',
    'Ubigeo',
    'Estado',
  ];

  const filas = personas.map((p) => [
    p.id,
    p.name,
    p.lastName || '',
    p.documentType || 'DNI',
    p.documentNumber || '',
    p.role || 'CLI',
    p.phone || '',
    p.email || '',
    p.street || '',
    p.ubigeoCode || '',
    p.state === 'A' ? 'Activo' : 'Inactivo',
  ].map(escaparCeldaCSV).join(','));

  const csv = [encabezados.join(','), ...filas].join('\n');
  await guardarYCompartirCSV(csv, `Reporte_Personas_${Date.now()}`);
}

/**
 * Exporta un CSV CONSOLIDADO que engloba un resumen por entidad
 */
export async function exportarReporteConsolidadoCSV(
  productos: Product[],
  proveedores: Supplier[],
  personas: Person[]
): Promise<void> {
  const lineas: string[] = [];

  lineas.push(escaparCeldaCSV('=== REPORTE EJECUTIVO CONSOLIDADO - LOS QUEENS AGRO S.A.C. ==='));
  lineas.push(`Fecha de Generacion: ${new Date().toLocaleString('es-PE')}`);
  lineas.push('');

  // Sección Productos
  lineas.push('--- SECCION PRODUCTOS ---');
  lineas.push(['ID', 'Producto', 'Precio', 'Stock', 'Estado'].join(','));
  productos.forEach((p) => {
    lineas.push([p.id, p.name, (Number(p.unitPrice) || 0).toFixed(2), p.quantity || 0, p.state === 'A' ? 'Activo' : 'Inactivo'].map(escaparCeldaCSV).join(','));
  });
  lineas.push('');

  // Sección Proveedores
  lineas.push('--- SECCION PROVEEDORES ---');
  lineas.push(['ID', 'Nombre_Comercial', 'RUC', 'Telefono', 'Estado'].join(','));
  proveedores.forEach((p) => {
    lineas.push([p.id, p.commercialName, p.ruc, p.phone, p.state === 'A' ? 'Activo' : 'Inactivo'].map(escaparCeldaCSV).join(','));
  });
  lineas.push('');

  // Sección Personas
  lineas.push('--- SECCION USUARIOS Y CLIENTES ---');
  lineas.push(['ID', 'Nombre_Completo', 'Documento', 'Rol', 'Estado'].join(','));
  personas.forEach((p) => {
    lineas.push([p.id, `${p.name} ${p.lastName || ''}`.trim(), `${p.documentType || 'DNI'} ${p.documentNumber || ''}`, p.role || 'CLI', p.state === 'A' ? 'Activo' : 'Inactivo'].map(escaparCeldaCSV).join(','));
  });

  await guardarYCompartirCSV(lineas.join('\n'), `Reporte_Consolidado_${Date.now()}`);
}

