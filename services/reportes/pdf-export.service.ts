import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { Category, Person, Product, Supplier } from '@/types';
import {
  calcularEstadisticasConsolidadas,
  calcularEstadisticasPersonas,
  calcularEstadisticasProductos,
  calcularEstadisticasProveedores,
} from './estadisticas.service';

const APP_TITLE = 'Los Queens Agro S.A.C.';
const APP_RUC = 'RUC: 20608945123';
const APP_SUBTITLE = 'Sistema Integrado de Gestión Agrícola';

function getBaseStyles(): string {
  return `
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1E293B; background: #FFFFFF; padding: 24px; font-size: 12px; }
      .header { border-bottom: 3px solid #0F3D2E; padding-bottom: 14px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; }
      .brand-title { color: #0F3D2E; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
      .brand-sub { color: #475569; font-size: 11px; margin-top: 3px; font-weight: 500; }
      .report-badge { background: #0F3D2E; color: #FFFFFF; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 4px; display: inline-block; margin-bottom: 4px; }
      .report-title { font-size: 16px; font-weight: 700; color: #0F172A; margin: 4px 0 2px 0; }
      .meta { font-size: 10px; color: #64748B; }
      
      .kpi-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
      .kpi-card { flex: 1 1 calc(25% - 10px); min-width: 120px; background: #F8FAFC; border: 1px solid #E2E8F0; border-left: 4px solid #0F3D2E; padding: 10px 12px; border-radius: 6px; }
      .kpi-value { font-size: 18px; font-weight: 800; color: #0F172A; }
      .kpi-label { font-size: 10px; color: #64748B; font-weight: 600; text-transform: uppercase; margin-top: 2px; }
      
      .section-heading { font-size: 13px; font-weight: 700; color: #0F3D2E; margin: 16px 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px; border-left: 3px solid #C9A227; padding-left: 8px; }
      
      table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
      th { background-color: #0F3D2E; color: #FFFFFF; font-weight: 700; text-align: left; padding: 7px 8px; font-size: 10px; text-transform: uppercase; }
      td { padding: 7px 8px; border-bottom: 1px solid #E2E8F0; vertical-align: middle; }
      tr:nth-child(even) td { background-color: #F8FAFC; }
      .text-right { text-align: right; }
      .text-center { text-align: center; }
      .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; }
      .badge-success { background: #DCFCE7; color: #166534; }
      .badge-danger { background: #FEE2E2; color: #991B1B; }
      .badge-warning { background: #FEF3C7; color: #92400E; }
      .badge-info { background: #DBEAFE; color: #1E40AF; }
      
      .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #CBD5E1; display: flex; justify-content: space-between; font-size: 9px; color: #64748B; }

      @media print {
        @page {
          size: A4 portrait;
          margin: 10mm 12mm;
        }
        body {
          padding: 0 !important;
          background: #FFFFFF !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .header {
          margin-bottom: 12px !important;
        }
        .kpi-grid {
          gap: 8px !important;
          margin-bottom: 14px !important;
        }
        tr {
          page-break-inside: avoid !important;
        }
        th, td {
          padding: 6px 8px !important;
        }
      }
    </style>
  `;
}

async function emitPdf(html: string, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
    // En Web: Generación y descarga directa del archivo PDF sin cuadro de impresión
    let iframe: HTMLIFrameElement | null = null;
    try {
      const html2canvasModule = await import('html2canvas');
      const html2canvas = (html2canvasModule as any).default || html2canvasModule;
      const jspdfModule = await import('jspdf');
      const jsPDF = jspdfModule.jsPDF || (jspdfModule as any).default;

      iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '0';
      iframe.style.top = '0';
      iframe.style.width = '794px'; // 210mm a 96 DPI (A4 estándar)
      iframe.style.height = '1123px'; // 297mm a 96 DPI
      iframe.style.border = 'none';
      iframe.style.zIndex = '-99999';
      iframe.style.opacity = '0.01';
      iframe.style.pointerEvents = 'none';
      document.body.appendChild(iframe);

      const frameDoc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!frameDoc || !iframe.contentWindow) {
        throw new Error('No se pudo inicializar el entorno de exportación');
      }

      frameDoc.open();
      frameDoc.write(html);
      frameDoc.close();

      // Esperar a que el navegador aplique fuentes y estilos en el iframe
      await new Promise((resolve) => setTimeout(resolve, 400));

      const scrollHeight = frameDoc.body?.scrollHeight || frameDoc.documentElement?.scrollHeight || 1123;
      iframe.style.height = `${Math.max(scrollHeight, 1123)}px`;

      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = await html2canvas(frameDoc.body, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF',
        windowWidth: 794,
        height: Math.max(scrollHeight, 1123),
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 5) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${fileName}.pdf`);
      return;
    } catch (e) {
      console.error('Error al generar PDF en web:', e);
      throw e;
    } finally {
      if (iframe && iframe.parentNode) {
        try {
          iframe.parentNode.removeChild(iframe);
        } catch {}
      }
    }
  }

  // En Móvil (Android / iOS):
  // Se genera el PDF con base64 para guardarlo en FileSystem.cacheDirectory.
  // Esto previene el error "Not allowed to read file under given URL" en ExpoSharing.
  const { uri, base64 } = await Print.printToFileAsync({ html, base64: true });
  const targetUri = `${FileSystem.cacheDirectory}${fileName}.pdf`;

  if (base64) {
    await FileSystem.writeAsStringAsync(targetUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } else {
    try {
      const info = await FileSystem.getInfoAsync(targetUri);
      if (info.exists) {
        await FileSystem.deleteAsync(targetUri, { idempotent: true });
      }
    } catch {}
    await FileSystem.copyAsync({ from: uri, to: targetUri });
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(targetUri, {
      mimeType: 'application/pdf',
      dialogTitle: `Exportar ${fileName}`,
      UTI: 'com.adobe.pdf',
    });
  }
}

/**
 * Genera y exporta el reporte en PDF de PRODUCTOS
 */
export async function exportarReporteProductosPDF(
  productos: Product[],
  categorias: Category[] = []
): Promise<void> {
  if (!productos || productos.length === 0) {
    throw new Error('No hay registros de productos disponibles para exportar.');
  }

  const stats = calcularEstadisticasProductos(productos, categorias);
  const fechaGeneracion = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
  const catMap = new Map<string, string>();
  categorias.forEach((c) => { if (c.id && c.name) catMap.set(c.id, c.name); });

  const rowsHtml = productos.map((p, idx) => {
    const catName = (p.categoryId && catMap.get(p.categoryId)) || p.categoryId || 'General';
    const precio = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    const totalItem = precio * stock;
    const isActivo = p.state === 'A';
    const estadoBadge = isActivo
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${p.name}</strong><br/><span style="font-size:9px;color:#64748B;">${p.description || '-'}</span></td>
        <td>${catName}</td>
        <td class="text-center">${p.mediaUnit || '-'}</td>
        <td class="text-right">S/ ${precio.toFixed(2)}</td>
        <td class="text-right" style="font-weight:700; ${stock === 0 ? 'color:#DC2626;' : stock <= 5 ? 'color:#D97706;' : ''}">${stock}</td>
        <td class="text-right">S/ ${totalItem.toFixed(2)}</td>
        <td class="text-center">${estadoBadge}</td>
      </tr>
    `;
  }).join('');

  const catRowsHtml = stats.porCategoria.map((c) => `
    <tr>
      <td>${c.categoria}</td>
      <td class="text-center">${c.cantidad}</td>
      <td class="text-center">${c.porcentaje}%</td>
      <td class="text-right">S/ ${c.valorTotal.toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Productos - ${APP_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${APP_TITLE}</div>
            <div class="brand-sub">${APP_SUBTITLE} • ${APP_RUC}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE INVENTARIO</span>
            <div class="report-title">Reporte General y Detallado de Productos</div>
            <div class="meta">Fecha de emisión: ${fechaGeneracion}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: #2563EB;">
            <div class="kpi-value">${stats.totalRegistros}</div>
            <div class="kpi-label">Total Productos</div>
          </div>
          <div class="kpi-card" style="border-left-color: #16A34A;">
            <div class="kpi-value">${stats.disponibles}</div>
            <div class="kpi-label">Disponibles</div>
          </div>
          <div class="kpi-card" style="border-left-color: #D97706;">
            <div class="kpi-value">${stats.stockBajo}</div>
            <div class="kpi-label">Stock Bajo (&le; ${stats.umbralStockBajo})</div>
          </div>
          <div class="kpi-card" style="border-left-color: #DC2626;">
            <div class="kpi-value">${stats.agotados}</div>
            <div class="kpi-label">Agotados (0 Stock)</div>
          </div>
          <div class="kpi-card" style="border-left-color: #0F3D2E;">
            <div class="kpi-value">S/ ${stats.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div class="kpi-label">Valor Total Inventario</div>
          </div>
          <div class="kpi-card" style="border-left-color: #8B5CF6;">
            <div class="kpi-value">S/ ${stats.precioPromedio.toFixed(2)}</div>
            <div class="kpi-label">Precio Unitario Promedio</div>
          </div>
        </div>

        <div class="section-heading">Distribución por Categorías</div>
        <table>
          <thead>
            <tr>
              <th>Categoría</th>
              <th class="text-center">Cantidad</th>
              <th class="text-center">Participación</th>
              <th class="text-right">Valor Financiero</th>
            </tr>
          </thead>
          <tbody>
            ${catRowsHtml}
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Catálogo Detallado de Productos (${stats.totalRegistros} ítems)</div>
        <table>
          <thead>
            <tr>
              <th class="text-center">#</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th class="text-center">Unidad</th>
              <th class="text-right">Precio Unit.</th>
              <th class="text-right">Stock</th>
              <th class="text-right">Total (S/)</th>
              <th class="text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <div>Reporte Oficial generado por el Sistema Móvil Los Queens Agro S.A.C.</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Productos_${Date.now()}`);
}

/**
 * Genera y exporta el reporte en PDF de PROVEEDORES
 */
export async function exportarReporteProveedoresPDF(proveedores: Supplier[]): Promise<void> {
  if (!proveedores || proveedores.length === 0) {
    throw new Error('No hay registros de proveedores disponibles para exportar.');
  }

  const stats = calcularEstadisticasProveedores(proveedores);
  const fechaGeneracion = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const rowsHtml = proveedores.map((p, idx) => {
    const isActivo = p.state === 'A';
    const estadoBadge = isActivo
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${p.commercialName}</strong></td>
        <td class="text-center">${p.ruc || '-'}</td>
        <td>${p.phone || '<span style="color:#94A3B8;">Sin teléfono</span>'}</td>
        <td>${p.email || '<span style="color:#94A3B8;">Sin correo</span>'}</td>
        <td class="text-center">${p.ubigeoCode || '-'}</td>
        <td>${p.address || '-'}</td>
        <td class="text-center">${estadoBadge}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Proveedores - ${APP_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${APP_TITLE}</div>
            <div class="brand-sub">${APP_SUBTITLE} • ${APP_RUC}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE PROVEEDORES</span>
            <div class="report-title">Padrón Oficial de Proveedores Homologados</div>
            <div class="meta">Fecha de emisión: ${fechaGeneracion}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: #2563EB;">
            <div class="kpi-value">${stats.totalRegistros}</div>
            <div class="kpi-label">Total Proveedores</div>
          </div>
          <div class="kpi-card" style="border-left-color: #16A34A;">
            <div class="kpi-value">${stats.activos}</div>
            <div class="kpi-label">Proveedores Activos</div>
          </div>
          <div class="kpi-card" style="border-left-color: #0D9488;">
            <div class="kpi-value">${stats.tasaActividad}%</div>
            <div class="kpi-label">Tasa de Homologación</div>
          </div>
          <div class="kpi-card" style="border-left-color: #8B5CF6;">
            <div class="kpi-value">${stats.conTelefono}</div>
            <div class="kpi-label">Con Teléfono Válido</div>
          </div>
          <div class="kpi-card" style="border-left-color: #EC4899;">
            <div class="kpi-value">${stats.conEmail}</div>
            <div class="kpi-label">Con Correo Electrónico</div>
          </div>
          <div class="kpi-card" style="border-left-color: #0F3D2E;">
            <div class="kpi-value">${stats.completitudContacto}%</div>
            <div class="kpi-label">Completitud de Contacto</div>
          </div>
        </div>

        <div class="section-heading">Distribución Geográfica por Región</div>
        <table>
          <thead>
            <tr>
              <th>Región / Ubigeo</th>
              <th class="text-center">Proveedores</th>
              <th class="text-center">Porcentaje (%)</th>
            </tr>
          </thead>
          <tbody>
            ${stats.porRegion.map((r) => `
              <tr>
                <td>${r.region}</td>
                <td class="text-center">${r.cantidad}</td>
                <td class="text-center">${r.porcentaje}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Listado Detallado de Proveedores (${stats.totalRegistros} registrados)</div>
        <table>
          <thead>
            <tr>
              <th class="text-center">#</th>
              <th>Nombre Comercial</th>
              <th class="text-center">RUC</th>
              <th>Teléfono</th>
              <th>Correo Electrónico</th>
              <th class="text-center">Ubigeo</th>
              <th>Dirección Fiscal</th>
              <th class="text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <div>Reporte Oficial generado por el Sistema Móvil Los Queens Agro S.A.C.</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Proveedores_${Date.now()}`);
}

/**
 * Genera y exporta el reporte en PDF de PERSONAS
 */
export async function exportarReportePersonasPDF(personas: Person[]): Promise<void> {
  if (!personas || personas.length === 0) {
    throw new Error('No hay registros de personas disponibles para exportar.');
  }

  const stats = calcularEstadisticasPersonas(personas);
  const fechaGeneracion = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const rowsHtml = personas.map((p, idx) => {
    const isActivo = p.state === 'A';
    const isAdm = (p.role || '').toUpperCase().startsWith('ADM');
    const rolBadge = isAdm
      ? '<span class="badge badge-info">ADMINISTRADOR</span>'
      : '<span class="badge badge-success">CLIENTE</span>';
    const estadoBadge = isActivo
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${p.name} ${p.lastName || ''}</strong></td>
        <td class="text-center"><strong>${p.documentType || 'DNI'}:</strong> ${p.documentNumber || '-'}</td>
        <td class="text-center">${rolBadge}</td>
        <td>${p.phone || '-'}</td>
        <td>${p.email || '-'}</td>
        <td>${p.street || '-'}</td>
        <td class="text-center">${estadoBadge}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Personas - ${APP_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${APP_TITLE}</div>
            <div class="brand-sub">${APP_SUBTITLE} • ${APP_RUC}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE USUARIOS Y PERSONAS</span>
            <div class="report-title">Padrón de Clientes y Personal Administrativo</div>
            <div class="meta">Fecha de emisión: ${fechaGeneracion}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: #2563EB;">
            <div class="kpi-value">${stats.totalRegistros}</div>
            <div class="kpi-label">Total Registrados</div>
          </div>
          <div class="kpi-card" style="border-left-color: #16A34A;">
            <div class="kpi-value">${stats.clientes}</div>
            <div class="kpi-label">Clientes Agrícolas</div>
          </div>
          <div class="kpi-card" style="border-left-color: #8B5CF6;">
            <div class="kpi-value">${stats.administradores}</div>
            <div class="kpi-label">Administradores</div>
          </div>
          <div class="kpi-card" style="border-left-color: #0D9488;">
            <div class="kpi-value">${stats.activos}</div>
            <div class="kpi-label">Personas Activas</div>
          </div>
          <div class="kpi-card" style="border-left-color: #0F3D2E;">
            <div class="kpi-value">${stats.conDni} DNI / ${stats.conCe} CE</div>
            <div class="kpi-label">Tipo de Documento</div>
          </div>
          <div class="kpi-card" style="border-left-color: #D97706;">
            <div class="kpi-value">${stats.tasaActividad}%</div>
            <div class="kpi-label">Tasa de Actividad</div>
          </div>
        </div>

        <div class="section-heading">Distribución por Rol y Tipo de Documento</div>
        <table>
          <thead>
            <tr>
              <th>Clasificación</th>
              <th class="text-center">Tipo / Rol</th>
              <th class="text-center">Cantidad</th>
              <th class="text-center">Porcentaje (%)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Rol de Usuario</td>
              <td class="text-center">Clientes Agrícolas (CLI)</td>
              <td class="text-center">${stats.clientes}</td>
              <td class="text-center">${stats.totalRegistros ? Math.round((stats.clientes / stats.totalRegistros) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Rol de Usuario</td>
              <td class="text-center">Administradores (ADM)</td>
              <td class="text-center">${stats.administradores}</td>
              <td class="text-center">${stats.totalRegistros ? Math.round((stats.administradores / stats.totalRegistros) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Documento de Identidad</td>
              <td class="text-center">DNI Nacional</td>
              <td class="text-center">${stats.conDni}</td>
              <td class="text-center">${stats.totalRegistros ? Math.round((stats.conDni / stats.totalRegistros) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Documento de Identidad</td>
              <td class="text-center">Carné de Extranjería (CE)</td>
              <td class="text-center">${stats.conCe}</td>
              <td class="text-center">${stats.totalRegistros ? Math.round((stats.conCe / stats.totalRegistros) * 100) : 0}%</td>
            </tr>
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Listado Detallado de Personas (${stats.totalRegistros} registros)</div>
        <table>
          <thead>
            <tr>
              <th class="text-center">#</th>
              <th>Nombre Completo</th>
              <th class="text-center">Documento</th>
              <th class="text-center">Rol</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Dirección</th>
              <th class="text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <div>Reporte Oficial generado por el Sistema Móvil Los Queens Agro S.A.C.</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Personas_${Date.now()}`);
}

/**
 * Genera y exporta el REPORTE EJECUTIVO CONSOLIDADO (las 3 entidades juntas)
 */
export async function exportarReporteConsolidadoPDF(
  productos: Product[],
  proveedores: Supplier[],
  personas: Person[],
  categorias: Category[] = []
): Promise<void> {
  const stats = calcularEstadisticasConsolidadas(productos, proveedores, personas, categorias);
  const fechaGeneracion = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte Ejecutivo Consolidado - ${APP_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${APP_TITLE}</div>
            <div class="brand-sub">${APP_SUBTITLE} • ${APP_RUC}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge" style="background:#C9A227;color:#0F3D2E;">INFORME DE GERENCIA</span>
            <div class="report-title">Reporte Ejecutivo Consolidado Empresarial</div>
            <div class="meta">Fecha de emisión: ${fechaGeneracion}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: #0F3D2E;">
            <div class="kpi-value">${stats.totalEntidades}</div>
            <div class="kpi-label">Total Registros en el Sistema</div>
          </div>
          <div class="kpi-card" style="border-left-color: #16A34A;">
            <div class="kpi-value">S/ ${stats.productos.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div class="kpi-label">Valor del Inventario Agrícola</div>
          </div>
          <div class="kpi-card" style="border-left-color: #2563EB;">
            <div class="kpi-value">${stats.productos.totalRegistros} (${stats.productos.disponibles} Disp.)</div>
            <div class="kpi-label">Productos en Catálogo</div>
          </div>
          <div class="kpi-card" style="border-left-color: #D97706;">
            <div class="kpi-value">${stats.proveedores.activos} / ${stats.proveedores.totalRegistros}</div>
            <div class="kpi-label">Proveedores Activos</div>
          </div>
          <div class="kpi-card" style="border-left-color: #8B5CF6;">
            <div class="kpi-value">${stats.personas.clientes} Clientes / ${stats.personas.administradores} Adm.</div>
            <div class="kpi-label">Usuarios del Sistema</div>
          </div>
        </div>

        <div class="section-heading">Ficha de Indicadores Clave de Desempeño (KPIs)</div>
        <table>
          <thead>
            <tr>
              <th>Área del Negocio</th>
              <th>Indicador Operativo</th>
              <th>Estado Actual</th>
              <th class="text-center">Semáforo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Inventario y Existencias</strong></td>
              <td>Stock disponible vs crítico</td>
              <td>${stats.productos.disponibles} con stock suficiente, ${stats.productos.stockBajo} en alerta baja, ${stats.productos.agotados} agotados</td>
              <td class="text-center"><span class="badge ${stats.productos.agotados > 0 ? 'badge-danger' : 'badge-success'}">${stats.productos.agotados > 0 ? 'ALERTA REPOSICIÓN' : 'ÓPTIMO'}</span></td>
            </tr>
            <tr>
              <td><strong>Abastecimiento Comercial</strong></td>
              <td>Homologación de Proveedores</td>
              <td>${stats.proveedores.tasaActividad}% activos (${stats.proveedores.conTelefono} con contacto telefónico directo)</td>
              <td class="text-center"><span class="badge ${stats.proveedores.tasaActividad >= 70 ? 'badge-success' : 'badge-warning'}">${stats.proveedores.tasaActividad >= 70 ? 'CONFORME' : 'EN REVISIÓN'}</span></td>
            </tr>
            <tr>
              <td><strong>Gestión Humana y Clientes</strong></td>
              <td>Composición de Usuarios</td>
              <td>${stats.personas.clientes} productores/clientes y ${stats.personas.administradores} administradores</td>
              <td class="text-center"><span class="badge badge-info">OPERATIVO</span></td>
            </tr>
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Top 5 Productos de Mayor Existencia</div>
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th class="text-center">Unidad</th>
              <th class="text-right">Precio Unitario</th>
              <th class="text-right">Stock</th>
              <th class="text-right">Valor Total (S/)</th>
            </tr>
          </thead>
          <tbody>
            ${[...productos]
              .sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0))
              .slice(0, 5)
              .map((p) => {
                const precio = Number(p.unitPrice) || 0;
                const stock = Number(p.quantity) || 0;
                return `
                  <tr>
                    <td><strong>${p.name}</strong></td>
                    <td class="text-center">${p.mediaUnit || '-'}</td>
                    <td class="text-right">S/ ${precio.toFixed(2)}</td>
                    <td class="text-right" style="font-weight:700;">${stock}</td>
                    <td class="text-right">S/ ${(precio * stock).toFixed(2)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>

        <div class="footer">
          <div>Informe Consolidado Oficial — Los Queens Agro S.A.C.</div>
          <div>Documento de Sustentación Técnica S15 - EE3</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Consolidado_${Date.now()}`);
}



export const exportProductReportPdf = exportarReporteProductosPDF;
export const exportSupplierReportPdf = exportarReporteProveedoresPDF;
export const exportPersonReportPdf = exportarReportePersonasPDF;
export const exportConsolidatedReportPdf = exportarReporteConsolidadoPDF;
