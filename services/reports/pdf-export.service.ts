import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { APP_NAME, APP_RUC, APP_SUFFIX } from '@/constants/config';
import { THEME } from '@/constants/theme';
import type { Category, Person, Product, Supplier } from '@/types';
import {
  calculateConsolidatedStats,
  calculatePersonStats,
  calculateProductStats,
  calculateSupplierStats,
} from './statistics.service';

const { colors } = THEME;

const COMPANY_TITLE = `${APP_NAME} ${APP_SUFFIX}`;
const COMPANY_RUC_LABEL = `RUC: ${APP_RUC}`;
const SYSTEM_SUBTITLE = 'Sistema Integrado de Gestión Agrícola';

function getBaseStyles(): string {
  return `
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: ${colors.textBody}; background: ${colors.surface}; padding: 24px; font-size: 12px; }
      .header { border-bottom: 3px solid ${colors.primary}; padding-bottom: 14px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; }
      .brand-title { color: ${colors.primary}; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
      .brand-sub { color: ${colors.textSlate}; font-size: 11px; margin-top: 3px; font-weight: 500; }
      .report-badge { background: ${colors.primary}; color: ${colors.textOnDark}; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 4px; display: inline-block; margin-bottom: 4px; }
      .report-title { font-size: 16px; font-weight: 700; color: ${colors.textHeading}; margin: 4px 0 2px 0; }
      .meta { font-size: 10px; color: ${colors.textSlateMuted}; }

      .kpi-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
      .kpi-card { flex: 1 1 calc(25% - 10px); min-width: 120px; background: ${colors.surfaceSlate}; border: 1px solid ${colors.borderSlate}; border-left: 4px solid ${colors.primary}; padding: 10px 12px; border-radius: 6px; }
      .kpi-value { font-size: 18px; font-weight: 800; color: ${colors.textHeading}; }
      .kpi-label { font-size: 10px; color: ${colors.textSlateMuted}; font-weight: 600; text-transform: uppercase; margin-top: 2px; }

      .section-heading { font-size: 13px; font-weight: 700; color: ${colors.primary}; margin: 16px 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px; border-left: 3px solid ${colors.brandGold}; padding-left: 8px; }

      table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
      th { background-color: ${colors.primary}; color: ${colors.textOnDark}; font-weight: 700; text-align: left; padding: 7px 8px; font-size: 10px; text-transform: uppercase; }
      td { padding: 7px 8px; border-bottom: 1px solid ${colors.borderSlate}; vertical-align: middle; }
      tr:nth-child(even) td { background-color: ${colors.surfaceSlate}; }
      .text-right { text-align: right; }
      .text-center { text-align: center; }
      .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; }
      .badge-success { background: ${colors.successBadgeBg}; color: ${colors.successBadgeText}; }
      .badge-danger { background: ${colors.dangerBadgeBg}; color: ${colors.dangerBadgeText}; }
      .badge-warning { background: ${colors.warningBadgeBg}; color: ${colors.warningText}; }
      .badge-info { background: ${colors.infoBadgeBg}; color: ${colors.infoBadgeText}; }

      .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid ${colors.borderSlateStrong}; display: flex; justify-content: space-between; font-size: 9px; color: ${colors.textSlateMuted}; }

      @media print {
        @page { size: A4 portrait; margin: 10mm 12mm; }
        body { padding: 0 !important; background: ${colors.surface} !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .header { margin-bottom: 12px !important; }
        .kpi-grid { gap: 8px !important; margin-bottom: 14px !important; }
        tr { page-break-inside: avoid !important; }
        th, td { padding: 6px 8px !important; }
      }
    </style>
  `;
}

async function emitPdf(html: string, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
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
      iframe.style.width = '794px';
      iframe.style.height = '1123px';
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

      await new Promise((resolve) => setTimeout(resolve, 400));

      const scrollHeight = frameDoc.body?.scrollHeight || frameDoc.documentElement?.scrollHeight || 1123;
      iframe.style.height = `${Math.max(scrollHeight, 1123)}px`;

      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = await html2canvas(frameDoc.body, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: colors.surface,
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
    } finally {
      if (iframe && iframe.parentNode) {
        try {
          iframe.parentNode.removeChild(iframe);
        } catch {}
      }
    }
  }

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
 * Generates and exports the Products report in PDF format.
 */
export async function exportProductReportPdf(
  products: Product[],
  categories: Category[] = []
): Promise<void> {
  if (!products || products.length === 0) {
    throw new Error('No hay registros de productos disponibles para exportar.');
  }

  const stats = calculateProductStats(products, categories);
  const generatedAt = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
  const categoryMap = new Map<string, string>();
  categories.forEach((c) => {
    if (c.id && c.name) categoryMap.set(c.id, c.name);
  });

  const rowsHtml = products.map((p, idx) => {
    const categoryName = (p.categoryId && categoryMap.get(p.categoryId)) || p.categoryId || 'General';
    const price = Number(p.unitPrice) || 0;
    const stock = Number(p.quantity) || 0;
    const totalItem = price * stock;
    const isActive = p.state === 'A';
    const statusBadge = isActive
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${p.name}</strong><br/><span style="font-size:9px;color:${colors.textSlateMuted};">${p.description || '-'}</span></td>
        <td>${categoryName}</td>
        <td class="text-center">${p.mediaUnit || '-'}</td>
        <td class="text-right">S/ ${price.toFixed(2)}</td>
        <td class="text-right" style="font-weight:700; ${stock === 0 ? `color:${colors.dangerBright};` : stock <= 5 ? `color:${colors.warningAccent};` : ''}">${stock}</td>
        <td class="text-right">S/ ${totalItem.toFixed(2)}</td>
        <td class="text-center">${statusBadge}</td>
      </tr>
    `;
  }).join('');

  const categoryRowsHtml = stats.byCategory.map((c) => `
    <tr>
      <td>${c.category}</td>
      <td class="text-center">${c.count}</td>
      <td class="text-center">${c.percentage}%</td>
      <td class="text-right">S/ ${c.totalValue.toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Productos - ${COMPANY_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${COMPANY_TITLE}</div>
            <div class="brand-sub">${SYSTEM_SUBTITLE} • ${COMPANY_RUC_LABEL}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE INVENTARIO</span>
            <div class="report-title">Reporte General y Detallado de Productos</div>
            <div class="meta">Fecha de emisión: ${generatedAt}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: ${colors.infoBright};">
            <div class="kpi-value">${stats.totalRecords}</div>
            <div class="kpi-label">Total Productos</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.successBright};">
            <div class="kpi-value">${stats.available}</div>
            <div class="kpi-label">Disponibles</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.warningAccent};">
            <div class="kpi-value">${stats.lowStock}</div>
            <div class="kpi-label">Stock Bajo (&le; ${stats.lowStockThreshold})</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.dangerBright};">
            <div class="kpi-value">${stats.outOfStock}</div>
            <div class="kpi-label">Agotados (0 Stock)</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.primary};">
            <div class="kpi-value">S/ ${stats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div class="kpi-label">Valor Total Inventario</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.purpleAccent};">
            <div class="kpi-value">S/ ${stats.averagePrice.toFixed(2)}</div>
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
            ${categoryRowsHtml}
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Catálogo Detallado de Productos (${stats.totalRecords} ítems)</div>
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
          <div>Reporte Oficial generado por el Sistema Móvil ${COMPANY_TITLE}</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Productos_${Date.now()}`);
}

/**
 * Generates and exports the Suppliers report in PDF format.
 */
export async function exportSupplierReportPdf(suppliers: Supplier[]): Promise<void> {
  if (!suppliers || suppliers.length === 0) {
    throw new Error('No hay registros de proveedores disponibles para exportar.');
  }

  const stats = calculateSupplierStats(suppliers);
  const generatedAt = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const rowsHtml = suppliers.map((s, idx) => {
    const isActive = s.state === 'A';
    const statusBadge = isActive
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${s.commercialName}</strong></td>
        <td class="text-center">${s.ruc || '-'}</td>
        <td>${s.phone || `<span style="color:${colors.textSlateLight};">Sin teléfono</span>`}</td>
        <td>${s.email || `<span style="color:${colors.textSlateLight};">Sin correo</span>`}</td>
        <td class="text-center">${s.ubigeoCode || '-'}</td>
        <td>${s.address || '-'}</td>
        <td class="text-center">${statusBadge}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Proveedores - ${COMPANY_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${COMPANY_TITLE}</div>
            <div class="brand-sub">${SYSTEM_SUBTITLE} • ${COMPANY_RUC_LABEL}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE PROVEEDORES</span>
            <div class="report-title">Padrón Oficial de Proveedores Homologados</div>
            <div class="meta">Fecha de emisión: ${generatedAt}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: ${colors.infoBright};">
            <div class="kpi-value">${stats.totalRecords}</div>
            <div class="kpi-label">Total Proveedores</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.successBright};">
            <div class="kpi-value">${stats.active}</div>
            <div class="kpi-label">Proveedores Activos</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.tealAccent};">
            <div class="kpi-value">${stats.activityRate}%</div>
            <div class="kpi-label">Tasa de Homologación</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.purpleAccent};">
            <div class="kpi-value">${stats.withPhone}</div>
            <div class="kpi-label">Con Teléfono Válido</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.pinkAccent};">
            <div class="kpi-value">${stats.withEmail}</div>
            <div class="kpi-label">Con Correo Electrónico</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.primary};">
            <div class="kpi-value">${stats.contactCompleteness}%</div>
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
            ${stats.byRegion.map((r) => `
              <tr>
                <td>${r.region}</td>
                <td class="text-center">${r.count}</td>
                <td class="text-center">${r.percentage}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Listado Detallado de Proveedores (${stats.totalRecords} registrados)</div>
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
          <div>Reporte Oficial generado por el Sistema Móvil ${COMPANY_TITLE}</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Proveedores_${Date.now()}`);
}

/**
 * Generates and exports the People report in PDF format.
 */
export async function exportPersonReportPdf(people: Person[]): Promise<void> {
  if (!people || people.length === 0) {
    throw new Error('No hay registros de personas disponibles para exportar.');
  }

  const stats = calculatePersonStats(people);
  const generatedAt = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const rowsHtml = people.map((p, idx) => {
    const isActive = p.state === 'A';
    const isAdmin = (p.role || '').toUpperCase().startsWith('ADM');
    const roleBadge = isAdmin
      ? '<span class="badge badge-info">ADMINISTRADOR</span>'
      : '<span class="badge badge-success">CLIENTE</span>';
    const statusBadge = isActive
      ? '<span class="badge badge-success">Activo</span>'
      : '<span class="badge badge-danger">Inactivo</span>';

    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${p.name} ${p.lastName || ''}</strong></td>
        <td class="text-center"><strong>${p.documentType || 'DNI'}:</strong> ${p.documentNumber || '-'}</td>
        <td class="text-center">${roleBadge}</td>
        <td>${p.phone || '-'}</td>
        <td>${p.email || '-'}</td>
        <td>${p.street || '-'}</td>
        <td class="text-center">${statusBadge}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte de Personas - ${COMPANY_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${COMPANY_TITLE}</div>
            <div class="brand-sub">${SYSTEM_SUBTITLE} • ${COMPANY_RUC_LABEL}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge">MÓDULO DE USUARIOS Y PERSONAS</span>
            <div class="report-title">Padrón de Clientes y Personal Administrativo</div>
            <div class="meta">Fecha de emisión: ${generatedAt}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: ${colors.infoBright};">
            <div class="kpi-value">${stats.totalRecords}</div>
            <div class="kpi-label">Total Registrados</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.successBright};">
            <div class="kpi-value">${stats.clients}</div>
            <div class="kpi-label">Clientes Agrícolas</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.purpleAccent};">
            <div class="kpi-value">${stats.administrators}</div>
            <div class="kpi-label">Administradores</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.tealAccent};">
            <div class="kpi-value">${stats.active}</div>
            <div class="kpi-label">Personas Activas</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.primary};">
            <div class="kpi-value">${stats.withDni} DNI / ${stats.withCe} CE</div>
            <div class="kpi-label">Tipo de Documento</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.warningAccent};">
            <div class="kpi-value">${stats.activityRate}%</div>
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
              <td class="text-center">${stats.clients}</td>
              <td class="text-center">${stats.totalRecords ? Math.round((stats.clients / stats.totalRecords) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Rol de Usuario</td>
              <td class="text-center">Administradores (ADM)</td>
              <td class="text-center">${stats.administrators}</td>
              <td class="text-center">${stats.totalRecords ? Math.round((stats.administrators / stats.totalRecords) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Documento de Identidad</td>
              <td class="text-center">DNI Nacional</td>
              <td class="text-center">${stats.withDni}</td>
              <td class="text-center">${stats.totalRecords ? Math.round((stats.withDni / stats.totalRecords) * 100) : 0}%</td>
            </tr>
            <tr>
              <td>Documento de Identidad</td>
              <td class="text-center">Carné de Extranjería (CE)</td>
              <td class="text-center">${stats.withCe}</td>
              <td class="text-center">${stats.totalRecords ? Math.round((stats.withCe / stats.totalRecords) * 100) : 0}%</td>
            </tr>
          </tbody>
        </table>

        <div class="section-heading" style="margin-top: 20px;">Listado Detallado de Personas (${stats.totalRecords} registros)</div>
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
          <div>Reporte Oficial generado por el Sistema Móvil ${COMPANY_TITLE}</div>
          <div>Página 1 / Documento para Sustentación Técnica</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Personas_${Date.now()}`);
}

/**
 * Generates and exports the consolidated executive report in PDF format.
 */
export async function exportConsolidatedReportPdf(
  products: Product[],
  suppliers: Supplier[],
  people: Person[],
  categories: Category[] = []
): Promise<void> {
  const stats = calculateConsolidatedStats(products, suppliers, people, categories);
  const generatedAt = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Reporte Ejecutivo Consolidado - ${COMPANY_TITLE}</title>
        ${getBaseStyles()}
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand-title">${COMPANY_TITLE}</div>
            <div class="brand-sub">${SYSTEM_SUBTITLE} • ${COMPANY_RUC_LABEL}</div>
          </div>
          <div style="text-align: right;">
            <span class="report-badge" style="background:${colors.brandGold};color:${colors.primary};">INFORME DE GERENCIA</span>
            <div class="report-title">Reporte Ejecutivo Consolidado Empresarial</div>
            <div class="meta">Fecha de emisión: ${generatedAt}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-left-color: ${colors.primary};">
            <div class="kpi-value">${stats.totalEntities}</div>
            <div class="kpi-label">Total Registros en el Sistema</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.successBright};">
            <div class="kpi-value">S/ ${stats.products.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div class="kpi-label">Valor del Inventario Agrícola</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.infoBright};">
            <div class="kpi-value">${stats.products.totalRecords} (${stats.products.available} Disp.)</div>
            <div class="kpi-label">Productos en Catálogo</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.warningAccent};">
            <div class="kpi-value">${stats.suppliers.active} / ${stats.suppliers.totalRecords}</div>
            <div class="kpi-label">Proveedores Activos</div>
          </div>
          <div class="kpi-card" style="border-left-color: ${colors.purpleAccent};">
            <div class="kpi-value">${stats.people.clients} Clientes / ${stats.people.administrators} Adm.</div>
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
              <td>${stats.products.available} con stock suficiente, ${stats.products.lowStock} en alerta baja, ${stats.products.outOfStock} agotados</td>
              <td class="text-center"><span class="badge ${stats.products.outOfStock > 0 ? 'badge-danger' : 'badge-success'}">${stats.products.outOfStock > 0 ? 'ALERTA REPOSICIÓN' : 'ÓPTIMO'}</span></td>
            </tr>
            <tr>
              <td><strong>Abastecimiento Comercial</strong></td>
              <td>Homologación de Proveedores</td>
              <td>${stats.suppliers.activityRate}% activos (${stats.suppliers.withPhone} con contacto telefónico directo)</td>
              <td class="text-center"><span class="badge ${stats.suppliers.activityRate >= 70 ? 'badge-success' : 'badge-warning'}">${stats.suppliers.activityRate >= 70 ? 'CONFORME' : 'EN REVISIÓN'}</span></td>
            </tr>
            <tr>
              <td><strong>Gestión Humana y Clientes</strong></td>
              <td>Composición de Usuarios</td>
              <td>${stats.people.clients} productores/clientes y ${stats.people.administrators} administradores</td>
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
            ${[...products]
              .sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0))
              .slice(0, 5)
              .map((p) => {
                const price = Number(p.unitPrice) || 0;
                const stock = Number(p.quantity) || 0;
                return `
                  <tr>
                    <td><strong>${p.name}</strong></td>
                    <td class="text-center">${p.mediaUnit || '-'}</td>
                    <td class="text-right">S/ ${price.toFixed(2)}</td>
                    <td class="text-right" style="font-weight:700;">${stock}</td>
                    <td class="text-right">S/ ${(price * stock).toFixed(2)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>

        <div class="footer">
          <div>Informe Consolidado Oficial — ${COMPANY_TITLE}</div>
          <div>Documento de Sustentación Técnica S15 - EE3</div>
        </div>
      </body>
    </html>
  `;

  await emitPdf(html, `Reporte_Consolidado_${Date.now()}`);
}
