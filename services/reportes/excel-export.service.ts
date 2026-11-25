import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { Category, Person, Product, Supplier } from '@/types';
import {
  calculateConsolidatedStats,
  calculatePersonStats,
  calculateProductStats,
  calculateSupplierStats,
} from './estadisticas.service';

const APP_NAME = 'Los Queens Agro S.A.C.';

async function saveAndShareWorkbook(wb: XLSX.WorkBook, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
    XLSX.writeFile(wb, `${fileName}.xlsx`);
    return;
  }

  const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  const path = `${FileSystem.cacheDirectory}${fileName}.xlsx`;
  await FileSystem.writeAsStringAsync(path, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Exportar Reporte Excel',
      UTI: 'com.microsoft.excel.xlsx',
    });
  }
}

/**
 * Export products report in Excel (.xlsx) format
 */
export async function exportProductReportExcel(
  products: Product[],
  categories: Category[] = []
): Promise<void> {
  if (!products || products.length === 0) {
    throw new Error('No hay registros de productos para exportar a Excel.');
  }

  const stats = calculateProductStats(products, categories);
  const catMap = new Map<string, string>();
  categories.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });

  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen Ejecutivo
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ['REPORTE EJECUTIVO DE PRODUCTOS E INVENTARIO'],
    ['Empresa:', APP_NAME],
    ['RUC:', '20608945123'],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR CLAVE', 'VALOR'],
    ['Total Productos', stats.totalRecords],
    ['Productos Activos', stats.active],
    ['Productos Inactivos', stats.inactive],
    ['Productos Disponibles (>5)', stats.available],
    ['Productos en Stock Bajo (1-5)', stats.lowStock],
    ['Productos Agotados (0)', stats.outOfStock],
    ['Valor Total del Inventario (PEN)', Number(stats.totalInventoryValue.toFixed(2))],
    ['Precio Promedio (PEN)', Number(stats.averagePrice.toFixed(2))],
    ['Producto de Mayor Precio', stats.highestPricedProduct?.name || '-'],
    ['Producto de Mayor Stock', stats.highestStockProduct?.name || '-'],
  ]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen KPIs');

  // Hoja 2: Detalle Operativo
  const detailRows = products.map((p) => {
    const price = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General';

    return {
      ID: p.id,
      Producto: p.name,
      Descripcion: p.description || '',
      Categoria: catName,
      Unidad_Medida: p.mediaUnit || '',
      Precio_Unitario_PEN: price,
      Stock_Actual: stock,
      Total_Valorizado_PEN: Number((price * stock).toFixed(2)),
      Fecha_Vencimiento: p.expirationDate ? p.expirationDate.slice(0, 10) : '',
      Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
    };
  });
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Catálogo Detallado');

  await saveAndShareWorkbook(wb, `Reporte_Productos_${Date.now()}`);
}

export const exportarReporteProductosExcel = exportProductReportExcel;

/**
 * Export suppliers report in Excel (.xlsx) format
 */
export async function exportSupplierReportExcel(suppliers: Supplier[]): Promise<void> {
  if (!suppliers || suppliers.length === 0) {
    throw new Error('No hay registros de proveedores para exportar a Excel.');
  }

  const stats = calculateSupplierStats(suppliers);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen de Proveedores
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ['REPORTE EJECUTIVO DE PROVEEDORES HOMOLOGADOS'],
    ['Empresa:', APP_NAME],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR', 'VALOR'],
    ['Total Proveedores', stats.totalRecords],
    ['Proveedores Activos', stats.active],
    ['Proveedores Inactivos', stats.inactive],
    ['Tasa de Actividad (%)', `${stats.activityRate}%`],
    ['Proveedores con Teléfono Registrado', stats.withPhone],
    ['Proveedores con Correo Electrónico', stats.withEmail],
    ['Proveedores con Dirección Fiscal', stats.withAddress],
    ['Completitud de Contacto (%)', `${stats.contactCompleteness}%`],
    ['Proveedor Más Reciente', stats.mostRecentSupplier?.commercialName || '-'],
  ]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Proveedores');

  // Hoja 2: Padrón de Proveedores
  const detailRows = suppliers.map((p) => ({
    ID: p.id,
    Nombre_Comercial: p.commercialName,
    RUC: p.ruc,
    Telefono: p.phone,
    Correo: p.email,
    Ubigeo: p.ubigeoCode || '',
    Direccion: p.address,
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  }));
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Padrón Detallado');

  await saveAndShareWorkbook(wb, `Reporte_Proveedores_${Date.now()}`);
}

export const exportarReporteProveedoresExcel = exportSupplierReportExcel;

/**
 * Export people report in Excel (.xlsx) format
 */
export async function exportPersonReportExcel(people: Person[]): Promise<void> {
  if (!people || people.length === 0) {
    throw new Error('No hay registros de personas para exportar a Excel.');
  }

  const stats = calculatePersonStats(people);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen de Personas
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ['REPORTE EJECUTIVO DE USUARIOS Y CLIENTES'],
    ['Empresa:', APP_NAME],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR', 'VALOR'],
    ['Total Personas Registradas', stats.totalRecords],
    ['Usuarios Activos', stats.active],
    ['Usuarios Inactivos', stats.inactive],
    ['Clientes Agrícolas', stats.clients],
    ['Personal Administrativo', stats.administrators],
    ['Documento Tipo DNI', stats.withDni],
    ['Documento Tipo CE', stats.withCe],
    ['Personas con Teléfono', stats.withPhone],
    ['Personas con Correo', stats.withEmail],
  ]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Personas');

  // Hoja 2: Listado de Personas
  const detailRows = people.map((p) => ({
    ID: p.id,
    Nombre: p.name,
    Apellidos: p.lastName || '',
    Tipo_Documento: p.documentType || 'DNI',
    Numero_Documento: p.documentNumber || '',
    Rol: (p.role || '').toUpperCase().startsWith('ADM') ? 'Administrador' : 'Cliente',
    Telefono: p.phone || '',
    Correo: p.email || '',
    Direccion: p.street || '',
    Ubigeo: p.ubigeoCode || '',
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  }));
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Personas');

  await saveAndShareWorkbook(wb, `Reporte_Personas_${Date.now()}`);
}

export const exportarReportePersonasExcel = exportPersonReportExcel;

/**
 * Export consolidated executive report in Excel with sheets for each entity
 */
export async function exportConsolidatedReportExcel(
  products: Product[],
  suppliers: Supplier[],
  people: Person[],
  categories: Category[] = []
): Promise<void> {
  const stats = calculateConsolidatedStats(products, suppliers, people, categories);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen Consolidado
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ['INFORME EJECUTIVO CONSOLIDADO — LOS QUEENS AGRO S.A.C.'],
    ['Fecha de Emisión:', new Date().toLocaleString('es-PE')],
    ['Total Entidades en Sistema:', stats.totalEntities],
    [''],
    ['MÉTRICA GLOBAL', 'VALOR'],
    ['Valor Financiero de Inventario (PEN)', Number(stats.products.totalInventoryValue.toFixed(2))],
    ['Total Productos en Catálogo', stats.products.totalRecords],
    ['Productos Disponibles', stats.products.available],
    ['Productos en Stock Bajo', stats.products.lowStock],
    ['Productos Agotados', stats.products.outOfStock],
    ['Total Proveedores Registrados', stats.suppliers.totalRecords],
    ['Proveedores Activos', stats.suppliers.active],
    ['Total Usuarios / Clientes', stats.people.totalRecords],
    ['Clientes Agrícolas', stats.people.clients],
    ['Administradores', stats.people.administrators],
  ]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Consolidado');

  // Hoja 2: Productos
  const catMap = new Map<string, string>();
  categories.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });
  const wsProd = XLSX.utils.json_to_sheet(products.map((p) => ({
    Producto: p.name,
    Categoria: (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General',
    Precio: Number(p.unitPrice) || 0,
    Stock: Number(p.quantity) || 0,
    Total: Number(((Number(p.unitPrice) || 0) * (Number(p.quantity) || 0)).toFixed(2)),
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  })));
  XLSX.utils.book_append_sheet(wb, wsProd, 'Productos');

  // Hoja 3: Proveedores
  const wsProv = XLSX.utils.json_to_sheet(suppliers.map((p) => ({
    Nombre: p.commercialName,
    RUC: p.ruc,
    Telefono: p.phone,
    Email: p.email,
    Direccion: p.address,
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  })));
  XLSX.utils.book_append_sheet(wb, wsProv, 'Proveedores');

  // Hoja 4: Personas
  const wsPers = XLSX.utils.json_to_sheet(people.map((p) => ({
    Nombre_Completo: `${p.name} ${p.lastName || ''}`.trim(),
    Documento: `${p.documentType || 'DNI'} ${p.documentNumber || ''}`,
    Rol: p.role,
    Telefono: p.phone,
    Email: p.email,
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  })));
  XLSX.utils.book_append_sheet(wb, wsPers, 'Personas');

  await saveAndShareWorkbook(wb, `Reporte_Consolidado_${Date.now()}`);
}

export const exportarReporteConsolidadoExcel = exportConsolidatedReportExcel;
