import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';
import {
  exportConsolidatedReportCsv,
  exportConsolidatedReportExcel,
  exportConsolidatedReportPdf,
  exportPersonReportCsv,
  exportPersonReportExcel,
  exportPersonReportPdf,
  exportProductReportCsv,
  exportProductReportExcel,
  exportProductReportPdf,
  exportSupplierReportCsv,
  exportSupplierReportExcel,
  exportSupplierReportPdf,
} from '@/services/reports';
import type { Category, Person, Product, Supplier } from '@/types';
import { showMessage } from '@/utils/feedback';

export type ReportTab = 'products' | 'suppliers' | 'people' | 'consolidated';
export type ExportFormat = 'PDF' | 'EXCEL' | 'CSV';

interface ExportDataset {
  products: Product[];
  suppliers: Supplier[];
  people: Person[];
  categories: Category[];
}

export function useReportExport() {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);

  const exportReport = useCallback(
    async (activeTab: ReportTab, format: ExportFormat, dataset: ExportDataset) => {
      const { products, suppliers, people, categories } = dataset;
      setExporting(format);
      try {
        if (activeTab === 'products') {
          if (format === 'PDF') await exportProductReportPdf(products, categories);
          else if (format === 'EXCEL') await exportProductReportExcel(products, categories);
          else await exportProductReportCsv(products, categories);
        } else if (activeTab === 'suppliers') {
          if (format === 'PDF') await exportSupplierReportPdf(suppliers);
          else if (format === 'EXCEL') await exportSupplierReportExcel(suppliers);
          else await exportSupplierReportCsv(suppliers);
        } else if (activeTab === 'people') {
          if (format === 'PDF') await exportPersonReportPdf(people);
          else if (format === 'EXCEL') await exportPersonReportExcel(people);
          else await exportPersonReportCsv(people);
        } else {
          if (format === 'PDF') await exportConsolidatedReportPdf(products, suppliers, people, categories);
          else if (format === 'EXCEL') await exportConsolidatedReportExcel(products, suppliers, people, categories);
          else await exportConsolidatedReportCsv(products, suppliers, people);
        }

        if (Platform.OS !== 'web') {
          Alert.alert('Éxito', `Reporte en formato ${format} preparado correctamente.`);
        }
      } catch (err: unknown) {
        showMessage(
          'Error al exportar',
          err instanceof Error ? err.message : 'No se pudo generar el archivo de reporte.'
        );
      } finally {
        setExporting(null);
      }
    },
    []
  );

  return {
    exporting,
    exportReport,
  };
}

export default useReportExport;
