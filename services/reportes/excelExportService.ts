import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { Category, Person, Product, Supplier } from '../index';
import {
  calcularEstadisticasConsolidadas,
  calcularEstadisticasPersonas,
  calcularEstadisticasProductos,
  calcularEstadisticasProveedores,
} from './estadisticasService';

const APP_NAME = 'Los Queens Agro S.A.C.';

async function saveAndShareWorkbook(wb: XLSX.WorkBook, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
    XLSX.writeFile(wb, `${fileName}.xlsx`);
    return;
  }

  const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  const ruta = `${FileSystem.cacheDirectory}${fileName}.xlsx`;
  await FileSystem.writeAsStringAsync(ruta, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(ruta, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Exportar Reporte Excel',
      UTI: 'com.microsoft.excel.xlsx',
    });
  }
}

/**
 * Exporta el reporte de PRODUCTOS en formato Excel (.xlsx)
 */
export async function exportarReporteProductosExcel(
  productos: Product[],
  categorias: Category[] = []
): Promise<void> {
  if (!productos || productos.length === 0) {
    throw new Error('No hay registros de productos para exportar a Excel.');
  }

  const stats = calcularEstadisticasProductos(productos, categorias);
  const catMap = new Map<string, string>();
  categorias.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });

  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen Ejecutivo
  const wsResumen = XLSX.utils.aoa_to_sheet([
    ['REPORTE EJECUTIVO DE PRODUCTOS E INVENTARIO'],
    ['Empresa:', APP_NAME],
    ['RUC:', '20608945123'],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR CLAVE', 'VALOR'],
    ['Total de Productos Registrados', stats.totalRegistros],
    ['Productos Activos', stats.activos],
    ['Productos Inactivos', stats.inactivos],
    ['Stock Disponible (> 5)', stats.disponibles],
    ['Stock Bajo (1 a 5)', stats.stockBajo],
    ['Agotados (Stock 0)', stats.agotados],
    ['Valor Financiero Total del Inventario (S/)', Number(stats.valorTotalInventario.toFixed(2))],
    ['Precio Unitario Promedio (S/)', Number(stats.precioPromedio.toFixed(2))],
    ['Producto de Mayor Precio', stats.productoMayorPrecio ? `${stats.productoMayorPrecio.name} (S/ ${Number(stats.productoMayorPrecio.unitPrice).toFixed(2)})` : 'N/A'],
    ['Producto con Mayor Stock', stats.productoMayorStock ? `${stats.productoMayorStock.name} (${stats.productoMayorStock.quantity} ${stats.productoMayorStock.mediaUnit || ''})` : 'N/A'],
  ]);
  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen KPIs');

  // Hoja 2: Detalle de Productos
  const filasDetalle = productos.map((p, index) => {
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General';
    const precio = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    return {
      Nro: index + 1,
      ID: p.id,
      Producto: p.name,
      Descripcion: p.description || '',
      Categoria: catName,
      Unidad_Medida: p.mediaUnit || '',
      Precio_Unitario_PEN: precio,
      Stock_Actual: stock,
      Valor_Total_PEN: Number((precio * stock).toFixed(2)),
      Fecha_Vencimiento: p.expirationDate ? p.expirationDate.slice(0, 10) : '',
      Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
    };
  });
  const wsDetalle = XLSX.utils.json_to_sheet(filasDetalle);
  XLSX.utils.book_append_sheet(wb, wsDetalle, 'Catálogo Detallado');

  // Hoja 3: Estadísticas por Categoría
  const filasCat = stats.porCategoria.map((c) => ({
    Categoria: c.categoria,
    Cantidad_Productos: c.cantidad,
    Porcentaje_Participacion: `${c.porcentaje}%`,
    Valor_Inventario_PEN: Number(c.valorTotal.toFixed(2)),
  }));
  const wsCat = XLSX.utils.json_to_sheet(filasCat);
  XLSX.utils.book_append_sheet(wb, wsCat, 'Por Categorías');

  await saveAndShareWorkbook(wb, `Reporte_Productos_${Date.now()}`);
}

/**
 * Exporta el reporte de PROVEEDORES en formato Excel (.xlsx)
 */
export async function exportarReporteProveedoresExcel(proveedores: Supplier[]): Promise<void> {
  if (!proveedores || proveedores.length === 0) {
    throw new Error('No hay registros de proveedores para exportar a Excel.');
  }

  const stats = calcularEstadisticasProveedores(proveedores);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen
  const wsResumen = XLSX.utils.aoa_to_sheet([
    ['PADRÓN DE PROVEEDORES HOMOLOGADOS'],
    ['Empresa:', APP_NAME],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR', 'VALOR'],
    ['Total Proveedores Registrados', stats.totalRegistros],
    ['Proveedores Activos', stats.activos],
    ['Proveedores Inactivos', stats.inactivos],
    ['Tasa de Actividad / Homologación', `${stats.tasaActividad}%`],
    ['Proveedores con Teléfono Registrado', stats.conTelefono],
    ['Proveedores con Correo Electrónico', stats.conEmail],
    ['Completitud de Contacto Directo', `${stats.completitudContacto}%`],
  ]);
  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

  // Hoja 2: Detalle
  const filasDetalle = proveedores.map((p, index) => ({
    Nro: index + 1,
    ID: p.id,
    Nombre_Comercial: p.commercialName,
    RUC: p.ruc || '',
    Telefono: p.phone || '',
    Email: p.email || '',
    Ubigeo: p.ubigeoCode || '',
    Direccion: p.address || '',
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  }));
  const wsDetalle = XLSX.utils.json_to_sheet(filasDetalle);
  XLSX.utils.book_append_sheet(wb, wsDetalle, 'Proveedores');

  // Hoja 3: Regiones
  const wsRegiones = XLSX.utils.json_to_sheet(stats.porRegion);
  XLSX.utils.book_append_sheet(wb, wsRegiones, 'Distribución Regional');

  await saveAndShareWorkbook(wb, `Reporte_Proveedores_${Date.now()}`);
}

/**
 * Exporta el reporte de PERSONAS en formato Excel (.xlsx)
 */
export async function exportarReportePersonasExcel(personas: Person[]): Promise<void> {
  if (!personas || personas.length === 0) {
    throw new Error('No hay registros de personas para exportar a Excel.');
  }

  const stats = calcularEstadisticasPersonas(personas);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen
  const wsResumen = XLSX.utils.aoa_to_sheet([
    ['PADRÓN DE USUARIOS Y PERSONAS'],
    ['Empresa:', APP_NAME],
    ['Fecha de Generación:', new Date().toLocaleString('es-PE')],
    [''],
    ['INDICADOR', 'VALOR'],
    ['Total Personas Registradas', stats.totalRegistros],
    ['Clientes Agrícolas (CLI)', stats.clientes],
    ['Administradores del Sistema (ADM)', stats.administradores],
    ['Usuarios Activos', stats.activos],
    ['Usuarios Inactivos', stats.inactivos],
    ['Documentos DNI', stats.conDni],
    ['Documentos Carné Extranjería (CE)', stats.conCe],
    ['Tasa de Actividad', `${stats.tasaActividad}%`],
  ]);
  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

  // Hoja 2: Detalle
  const filasDetalle = personas.map((p, index) => ({
    Nro: index + 1,
    ID: p.id,
    Nombre: p.name,
    Apellidos: p.lastName || '',
    Tipo_Documento: p.documentType || 'DNI',
    Numero_Documento: p.documentNumber || '',
    Rol: p.role || 'CLI',
    Telefono: p.phone || '',
    Email: p.email || '',
    Direccion: p.street || '',
    Ubigeo: p.ubigeoCode || '',
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  }));
  const wsDetalle = XLSX.utils.json_to_sheet(filasDetalle);
  XLSX.utils.book_append_sheet(wb, wsDetalle, 'Personas');

  await saveAndShareWorkbook(wb, `Reporte_Personas_${Date.now()}`);
}

/**
 * Exporta el REPORTE EJECUTIVO CONSOLIDADO en Excel con hojas para cada entidad
 */
export async function exportarReporteConsolidadoExcel(
  productos: Product[],
  proveedores: Supplier[],
  personas: Person[],
  categorias: Category[] = []
): Promise<void> {
  const stats = calcularEstadisticasConsolidadas(productos, proveedores, personas, categorias);
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen Consolidado
  const wsResumen = XLSX.utils.aoa_to_sheet([
    ['INFORME EJECUTIVO CONSOLIDADO — LOS QUEENS AGRO S.A.C.'],
    ['Fecha de Emisión:', new Date().toLocaleString('es-PE')],
    ['Total Entidades en Sistema:', stats.totalEntidades],
    [''],
    ['MÉTRICA GLOBAL', 'VALOR'],
    ['Valor Financiero de Inventario (PEN)', Number(stats.productos.valorTotalInventario.toFixed(2))],
    ['Total Productos en Catálogo', stats.productos.totalRegistros],
    ['Productos Disponibles', stats.productos.disponibles],
    ['Productos en Stock Bajo', stats.productos.stockBajo],
    ['Productos Agotados', stats.productos.agotados],
    ['Total Proveedores Registrados', stats.proveedores.totalRegistros],
    ['Proveedores Activos', stats.proveedores.activos],
    ['Total Usuarios / Clientes', stats.personas.totalRegistros],
    ['Clientes Agrícolas', stats.personas.clientes],
    ['Administradores', stats.personas.administradores],
  ]);
  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen Consolidado');

  // Hoja 2: Productos
  const catMap = new Map<string, string>();
  categorias.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });
  const wsProd = XLSX.utils.json_to_sheet(productos.map((p) => ({
    Producto: p.name,
    Categoria: (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General',
    Precio: Number(p.unitPrice) || 0,
    Stock: Number(p.quantity) || 0,
    Total: Number(((Number(p.unitPrice) || 0) * (Number(p.quantity) || 0)).toFixed(2)),
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  })));
  XLSX.utils.book_append_sheet(wb, wsProd, 'Productos');

  // Hoja 3: Proveedores
  const wsProv = XLSX.utils.json_to_sheet(proveedores.map((p) => ({
    Nombre: p.commercialName,
    RUC: p.ruc,
    Telefono: p.phone,
    Email: p.email,
    Direccion: p.address,
    Estado: p.state === 'A' ? 'Activo' : 'Inactivo',
  })));
  XLSX.utils.book_append_sheet(wb, wsProv, 'Proveedores');

  // Hoja 4: Personas
  const wsPers = XLSX.utils.json_to_sheet(personas.map((p) => ({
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

