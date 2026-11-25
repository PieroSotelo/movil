import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { Category, Person, Product, Supplier } from '@/types';

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (text.includes(',') || text.includes('"') || text.includes('\n') || text.includes(';')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

async function saveAndShareCsv(content: string, fileName: string): Promise<void> {
  const contentWithBom = '\uFEFF' + content;

  if (Platform.OS === 'web') {
    const blob = new Blob([contentWithBom], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${fileName}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    return;
  }

  const path = `${FileSystem.cacheDirectory}${fileName}.csv`;
  await FileSystem.writeAsStringAsync(path, contentWithBom, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path, {
      mimeType: 'text/csv',
      dialogTitle: `Exportar ${fileName}`,
      UTI: 'public.comma-separated-values-text',
    });
  }
}

/**
 * Export products report in CSV format.
 */
export async function exportProductReportCsv(
  products: Product[],
  categories: Category[] = []
): Promise<void> {
  if (!products || products.length === 0) {
    throw new Error('No hay productos disponibles para exportar a CSV.');
  }

  const categoryMap = new Map<string, string>();
  categories.forEach((c) => {
    if (c.id && c.name) categoryMap.set(c.id, c.name);
  });

  const headers = [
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

  const rows = products.map((p) => {
    const price = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    const categoryName = (p.categoryId && categoryMap.get(p.categoryId)) || p.categoryId || 'General';

    return [
      p.id,
      p.name,
      p.description || '',
      categoryName,
      p.mediaUnit || '',
      price.toFixed(2),
      stock,
      (price * stock).toFixed(2),
      p.expirationDate ? p.expirationDate.slice(0, 10) : '',
      p.state === 'A' ? 'Activo' : 'Inactivo',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  await saveAndShareCsv(csv, `Reporte_Productos_${Date.now()}`);
}

/**
 * Export suppliers report in CSV format.
 */
export async function exportSupplierReportCsv(suppliers: Supplier[]): Promise<void> {
  if (!suppliers || suppliers.length === 0) {
    throw new Error('No hay proveedores disponibles para exportar a CSV.');
  }

  const headers = [
    'Codigo',
    'Nombre_Comercial',
    'RUC',
    'Telefono',
    'Correo',
    'Ubigeo',
    'Direccion',
    'Estado',
  ];

  const rows = suppliers.map((s) =>
    [
      s.id,
      s.commercialName,
      s.ruc,
      s.phone,
      s.email,
      s.ubigeoCode,
      s.address,
      s.state === 'A' ? 'Activo' : 'Inactivo',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  await saveAndShareCsv(csv, `Reporte_Proveedores_${Date.now()}`);
}

/**
 * Export people report in CSV format.
 */
export async function exportPersonReportCsv(people: Person[]): Promise<void> {
  if (!people || people.length === 0) {
    throw new Error('No hay personas disponibles para exportar a CSV.');
  }

  const headers = [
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

  const rows = people.map((p) =>
    [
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
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  await saveAndShareCsv(csv, `Reporte_Personas_${Date.now()}`);
}

/**
 * Export consolidated report in CSV format.
 */
export async function exportConsolidatedReportCsv(
  products: Product[],
  suppliers: Supplier[],
  people: Person[]
): Promise<void> {
  const lines: string[] = [];

  lines.push(escapeCsvCell('=== REPORTE EJECUTIVO CONSOLIDADO - LOS QUEENS AGRO S.A.C. ==='));
  lines.push(`Fecha de Generacion: ${new Date().toLocaleString('es-PE')}`);
  lines.push('');

  lines.push('--- SECCION PRODUCTOS ---');
  lines.push(['ID', 'Producto', 'Precio', 'Stock', 'Estado'].join(','));
  products.forEach((p) => {
    lines.push([p.id, p.name, (Number(p.unitPrice) || 0).toFixed(2), p.quantity || 0, p.state === 'A' ? 'Activo' : 'Inactivo'].map(escapeCsvCell).join(','));
  });
  lines.push('');

  lines.push('--- SECCION PROVEEDORES ---');
  lines.push(['ID', 'Nombre_Comercial', 'RUC', 'Telefono', 'Estado'].join(','));
  suppliers.forEach((s) => {
    lines.push([s.id, s.commercialName, s.ruc, s.phone, s.state === 'A' ? 'Activo' : 'Inactivo'].map(escapeCsvCell).join(','));
  });
  lines.push('');

  lines.push('--- SECCION USUARIOS Y CLIENTES ---');
  lines.push(['ID', 'Nombre_Completo', 'Documento', 'Rol', 'Estado'].join(','));
  people.forEach((p) => {
    lines.push([p.id, `${p.name} ${p.lastName || ''}`.trim(), `${p.documentType || 'DNI'} ${p.documentNumber || ''}`, p.role || 'CLI', p.state === 'A' ? 'Activo' : 'Inactivo'].map(escapeCsvCell).join(','));
  });

  await saveAndShareCsv(lines.join('\n'), `Reporte_Consolidado_${Date.now()}`);
}
