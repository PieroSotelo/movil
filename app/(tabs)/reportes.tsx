import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScreenContainer } from '@/components/common';
import ErrorState from '@/components/error-state';
import LoadingState from '@/components/loading-state';
import TopBar from '@/components/top-bar';
import { EstadisticasPanel } from '@/components/reportes/estadisticas-panel';
import { ReporteDetalladoList } from '@/components/reportes/reporte-detallado-list';
import { KpiItem, ReporteGeneralCard } from '@/components/reportes/reporte-general-card';
import { Theme } from '@/constants/theme';
import { showMessage } from '@/utils/feedback';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useResource } from '@/hooks/use-resource';
import type { Category, Person, Product, Supplier } from '@/types';
import {
  exportConsolidatedReportCsv,
  exportPersonReportCsv,
  exportProductReportCsv,
  exportSupplierReportCsv,
} from '@/services/reportes/csv-export.service';
import { DataSyncService } from '@/services/reportes/data-sync.service';
import {
  calculateConsolidatedStats,
  calculatePersonStats,
  calculateProductStats,
  calculateSupplierStats,
} from '@/services/reportes/estadisticas.service';
import {
  exportConsolidatedReportExcel,
  exportPersonReportExcel,
  exportProductReportExcel,
  exportSupplierReportExcel,
} from '@/services/reportes/excel-export.service';
import {
  exportConsolidatedReportPdf,
  exportPersonReportPdf,
  exportProductReportPdf,
  exportSupplierReportPdf,
} from '@/services/reportes/pdf-export.service';

type ReportTab = 'productos' | 'proveedores' | 'personas' | 'consolidado';

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_SUPPLIERS: Supplier[] = [];
const EMPTY_PEOPLE: Person[] = [];
const EMPTY_CATEGORIES: Category[] = [];

export default function ReportesScreen() {
  const [activeTab, setActiveTab] = useState<ReportTab>('productos');
  const [exporting, setExporting] = useState<'PDF' | 'EXCEL' | 'CSV' | null>(null);
  const reportResource = useResource(DataSyncService.loadAllReportData);
  const reportData = reportResource.data;
  const productos = reportData?.products ?? EMPTY_PRODUCTS;
  const proveedores = reportData?.suppliers ?? EMPTY_SUPPLIERS;
  const personas = reportData?.people ?? EMPTY_PEOPLE;
  const categorias = reportData?.categories ?? EMPTY_CATEGORIES;
  const isOffline = reportData?.isOffline ?? false;
  const loading = reportResource.loading;
  const loadData = reportResource.reload;
  const { isDesktop } = useBreakpoint();

  // Cálculos estadísticos reactivos
  const statsProd = useMemo(
    () => calculateProductStats(productos, categorias),
    [productos, categorias]
  );
  const statsProv = useMemo(
    () => calculateSupplierStats(proveedores),
    [proveedores]
  );
  const statsPers = useMemo(
    () => calculatePersonStats(personas),
    [personas]
  );
  const statsConsolidado = useMemo(
    () => calculateConsolidatedStats(productos, proveedores, personas, categorias),
    [productos, proveedores, personas, categorias]
  );

  // Manejo de exportación
  const handleExport = async (formato: 'PDF' | 'EXCEL' | 'CSV') => {
    setExporting(formato);
    try {
      if (activeTab === 'productos') {
        if (formato === 'PDF') await exportProductReportPdf(productos, categorias);
        else if (formato === 'EXCEL') await exportProductReportExcel(productos, categorias);
        else await exportProductReportCsv(productos, categorias);
      } else if (activeTab === 'proveedores') {
        if (formato === 'PDF') await exportSupplierReportPdf(proveedores);
        else if (formato === 'EXCEL') await exportSupplierReportExcel(proveedores);
        else await exportSupplierReportCsv(proveedores);
      } else if (activeTab === 'personas') {
        if (formato === 'PDF') await exportPersonReportPdf(personas);
        else if (formato === 'EXCEL') await exportPersonReportExcel(personas);
        else await exportPersonReportCsv(personas);
      } else {
        // Consolidado
        if (formato === 'PDF') await exportConsolidatedReportPdf(productos, proveedores, personas, categorias);
        else if (formato === 'EXCEL') await exportConsolidatedReportExcel(productos, proveedores, personas, categorias);
        else await exportConsolidatedReportCsv(productos, proveedores, personas);
      }

      if (Platform.OS !== 'web') {
        Alert.alert('Éxito', `Reporte en formato ${formato} preparado correctamente.`);
      }
    } catch (err: unknown) {
      showMessage(
        'Error al exportar',
        err instanceof Error ? err.message : 'No se pudo generar el archivo de reporte.'
      );
    } finally {
      setExporting(null);
    }
  };

  // Indicadores de KPI para el Reporte General
  const kpisProductos: KpiItem[] = [
    { valor: statsProd.totalRegistros, label: 'Total Productos', color: '#2563EB' },
    { valor: statsProd.disponibles, label: 'En Stock (>5)', color: '#16A34A', sublabel: 'Existencias óptimas' },
    { valor: statsProd.stockBajo, label: `Stock Bajo (≤${statsProd.umbralStockBajo})`, color: '#D97706', sublabel: 'Alerta reposición' },
    { valor: statsProd.agotados, label: 'Agotados (0)', color: '#DC2626', sublabel: 'Quiebre de inventario' },
    { valor: `S/ ${statsProd.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, label: 'Valor Inventario', color: '#0F3D2E' },
    { valor: statsProd.activos, label: 'Registros Activos', color: '#0D9488' },
  ];

  const kpisProveedores: KpiItem[] = [
    { valor: statsProv.totalRegistros, label: 'Total Proveedores', color: '#2563EB' },
    { valor: statsProv.activos, label: 'Proveedores Activos', color: '#16A34A' },
    { valor: `${statsProv.tasaActividad}%`, label: 'Tasa Homologación', color: '#0D9488', sublabel: 'En operación' },
    { valor: statsProv.conTelefono, label: 'Con Teléfono', color: '#8B5CF6' },
    { valor: statsProv.conEmail, label: 'Con Correo', color: '#EC4899' },
    { valor: `${statsProv.completitudContacto}%`, label: 'Contacto Completo', color: '#0F3D2E' },
  ];

  const kpisPersonas: KpiItem[] = [
    { valor: statsPers.totalRegistros, label: 'Total Usuarios', color: '#2563EB' },
    { valor: statsPers.clientes, label: 'Clientes Agrícolas', color: '#16A34A' },
    { valor: statsPers.administradores, label: 'Administradores', color: '#8B5CF6' },
    { valor: statsPers.activos, label: 'Usuarios Activos', color: '#0D9488' },
    { valor: statsPers.conDni, label: 'Documentos DNI', color: '#D97706' },
    { valor: statsPers.conCe, label: 'Carné Extranjería', color: '#64748B' },
  ];

  const kpisConsolidado: KpiItem[] = [
    { valor: statsConsolidado.totalEntidades, label: 'Total Entidades', color: '#0F3D2E' },
    { valor: `S/ ${statsProd.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, label: 'Valor Inventario', color: '#16A34A' },
    { valor: `${statsProd.totalRegistros} ítems`, label: 'Catálogo Productos', color: '#2563EB' },
    { valor: `${statsProv.activos} de ${statsProv.totalRegistros}`, label: 'Proveedores Activos', color: '#D97706' },
    { valor: `${statsPers.clientes} Clientes`, label: 'Padrón Clientes', color: '#8B5CF6' },
    { valor: `${statsPers.administradores} Admin`, label: 'Equipo Gestión', color: '#0D9488' },
  ];

  return (
    <ScreenContainer>
      <TopBar
        title="Módulo de Reportes"
        subtitle="Analítica ejecutiva, estadísticas y exportación"
        rightElement={
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={loadData}
            accessibilityLabel="Actualizar reportes"
          >
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadData}
            tintColor={Theme.colors.primary}
          />
        }
      >
        {!reportData ? (
          loading ? (
            <LoadingState label="Cargando reportes..." />
          ) : reportResource.error ? (
            <ErrorState message={reportResource.error.message} onRetry={loadData} />
          ) : null
        ) : (
          <>
        {/* Banner de Modo Offline si aplica */}
        {isOffline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={18} color="#92400E" />
            <Text style={styles.offlineBannerText}>
              Modo sin conexión: Reporte calculado con datos locales sincronizados.
            </Text>
          </View>
        )}

                {/* ENCABEZADO SUPERIOR EN MÓVIL */}
        {!isDesktop && (
          <View style={styles.mobileHeaderCard}>
            <View style={styles.mobileHeaderInfo}>
              <Text style={styles.mobileHeaderTitle}>Módulo de Reportes</Text>
              <Text style={styles.mobileHeaderSubtitle}>
                Analítica ejecutiva y exportación
              </Text>
            </View>
            <TouchableOpacity
              style={styles.mobileRefreshBtn}
              onPress={loadData}
              accessibilityLabel="Actualizar reportes"
              activeOpacity={0.7}
            >
              <Ionicons name="refresh" size={17} color="#0F3D2E" />
            </TouchableOpacity>
          </View>
        )}

        {/* SELECTOR DE ENTIDAD / PESTAÑAS */}
        {isDesktop ? (
          <View style={styles.tabSelector}>
            <Pressable
              style={[styles.tabButton, activeTab === 'productos' && styles.tabButtonActive]}
              onPress={() => setActiveTab('productos')}
            >
              <Ionicons
                name="leaf"
                size={15}
                color={activeTab === 'productos' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[styles.tabText, activeTab === 'productos' && styles.tabTextActive]}
              >
                Productos
              </Text>
            </Pressable>

            <Pressable
              style={[styles.tabButton, activeTab === 'proveedores' && styles.tabButtonActive]}
              onPress={() => setActiveTab('proveedores')}
            >
              <Ionicons
                name="storefront"
                size={15}
                color={activeTab === 'proveedores' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[styles.tabText, activeTab === 'proveedores' && styles.tabTextActive]}
              >
                Proveedores
              </Text>
            </Pressable>

            <Pressable
              style={[styles.tabButton, activeTab === 'personas' && styles.tabButtonActive]}
              onPress={() => setActiveTab('personas')}
            >
              <Ionicons
                name="people"
                size={15}
                color={activeTab === 'personas' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[styles.tabText, activeTab === 'personas' && styles.tabTextActive]}
              >
                Personas
              </Text>
            </Pressable>

            <Pressable
              style={[styles.tabButton, activeTab === 'consolidado' && styles.tabButtonActive]}
              onPress={() => setActiveTab('consolidado')}
            >
              <Ionicons
                name="bar-chart"
                size={15}
                color={activeTab === 'consolidado' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[styles.tabText, activeTab === 'consolidado' && styles.tabTextActive]}
              >
                Global
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.tabGridMobile}>
            <View style={styles.tabRowMobile}>
              <Pressable
                style={[
                  styles.tabButtonMobile,
                  activeTab === 'productos' && styles.tabButtonActiveMobile,
                ]}
                onPress={() => setActiveTab('productos')}
              >
                <Ionicons
                  name="leaf"
                  size={16}
                  color={activeTab === 'productos' ? '#FFFFFF' : '#0F3D2E'}
                />
                <Text
                  style={[
                    styles.tabTextMobile,
                    activeTab === 'productos' && styles.tabTextActiveMobile,
                  ]}
                >
                  Productos
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.tabButtonMobile,
                  activeTab === 'proveedores' && styles.tabButtonActiveMobile,
                ]}
                onPress={() => setActiveTab('proveedores')}
              >
                <Ionicons
                  name="storefront"
                  size={16}
                  color={activeTab === 'proveedores' ? '#FFFFFF' : '#0F3D2E'}
                />
                <Text
                  style={[
                    styles.tabTextMobile,
                    activeTab === 'proveedores' && styles.tabTextActiveMobile,
                  ]}
                >
                  Proveedores
                </Text>
              </Pressable>
            </View>

            <View style={styles.tabRowMobile}>
              <Pressable
                style={[
                  styles.tabButtonMobile,
                  activeTab === 'personas' && styles.tabButtonActiveMobile,
                ]}
                onPress={() => setActiveTab('personas')}
              >
                <Ionicons
                  name="people"
                  size={16}
                  color={activeTab === 'personas' ? '#FFFFFF' : '#0F3D2E'}
                />
                <Text
                  style={[
                    styles.tabTextMobile,
                    activeTab === 'personas' && styles.tabTextActiveMobile,
                  ]}
                >
                  Personas
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.tabButtonMobile,
                  activeTab === 'consolidado' && styles.tabButtonActiveMobile,
                ]}
                onPress={() => setActiveTab('consolidado')}
              >
                <Ionicons
                  name="bar-chart"
                  size={16}
                  color={activeTab === 'consolidado' ? '#FFFFFF' : '#0F3D2E'}
                />
                <Text
                  style={[
                    styles.tabTextMobile,
                    activeTab === 'consolidado' && styles.tabTextActiveMobile,
                  ]}
                >
                  Global
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* BARRA DE BOTONES DE EXPORTACIÓN */}
        {isDesktop ? (
          <View style={styles.exportSection}>
            <Text style={styles.exportTitle}>Exportar Reporte ({activeTab.toUpperCase()}):</Text>
            <View style={styles.exportRow}>
              {/* Botón PDF */}
              <TouchableOpacity
                style={[styles.exportBtn, { backgroundColor: '#DC2626' }]}
                onPress={() => handleExport('PDF')}
                disabled={exporting !== null}
              >
                {exporting === 'PDF' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.exportBtnContent}>
                    <Ionicons name="document-text" size={16} color="#FFFFFF" />
                    <Text style={styles.exportBtnText}>PDF</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Botón Excel */}
              <TouchableOpacity
                style={[styles.exportBtn, { backgroundColor: '#16A34A' }]}
                onPress={() => handleExport('EXCEL')}
                disabled={exporting !== null}
              >
                {exporting === 'EXCEL' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.exportBtnContent}>
                    <Ionicons name="grid" size={16} color="#FFFFFF" />
                    <Text style={styles.exportBtnText}>Excel</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Botón CSV */}
              <TouchableOpacity
                style={[styles.exportBtn, { backgroundColor: '#2563EB' }]}
                onPress={() => handleExport('CSV')}
                disabled={exporting !== null}
              >
                {exporting === 'CSV' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.exportBtnContent}>
                    <Ionicons name="code-download" size={16} color="#FFFFFF" />
                    <Text style={styles.exportBtnText}>CSV</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.mobileExportCard}>
            <View style={styles.mobileExportHeader}>
              <View style={styles.mobileExportIconCircle}>
                <Ionicons name="download-outline" size={16} color="#0F3D2E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.mobileExportTitle}>Exportar Reporte</Text>
                <Text style={styles.mobileExportSubtitle}>
                  {activeTab === 'productos'
                    ? 'Catálogo e Inventario'
                    : activeTab === 'proveedores'
                    ? 'Proveedores Homologados'
                    : activeTab === 'personas'
                    ? 'Personal y Usuarios'
                    : 'Resumen Consolidado'}
                </Text>
              </View>
              <View style={styles.mobileExportBadge}>
                <Text style={styles.mobileExportBadgeText}>{activeTab.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.mobileExportButtonsRow}>
              {/* Botón PDF */}
              <TouchableOpacity
                style={[styles.mobileExportBtn, styles.mobileExportBtnPdf]}
                onPress={() => handleExport('PDF')}
                disabled={exporting !== null}
                activeOpacity={0.8}
              >
                {exporting === 'PDF' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="document-text" size={16} color="#FFFFFF" />
                    <Text style={styles.mobileExportBtnText}>PDF</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Botón Excel */}
              <TouchableOpacity
                style={[styles.mobileExportBtn, styles.mobileExportBtnExcel]}
                onPress={() => handleExport('EXCEL')}
                disabled={exporting !== null}
                activeOpacity={0.8}
              >
                {exporting === 'EXCEL' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="grid" size={16} color="#FFFFFF" />
                    <Text style={styles.mobileExportBtnText}>Excel</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Botón CSV */}
              <TouchableOpacity
                style={[styles.mobileExportBtn, styles.mobileExportBtnCsv]}
                onPress={() => handleExport('CSV')}
                disabled={exporting !== null}
                activeOpacity={0.8}
              >
                {exporting === 'CSV' ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="code-download" size={16} color="#FFFFFF" />
                    <Text style={styles.mobileExportBtnText}>CSV</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* CONTENIDO SEGÚN LA PESTAÑA */}
        {activeTab === 'productos' && (
          <>
            <ReporteGeneralCard
              nombreSistema="Los Queens Agro S.A.C."
              subtitulo="Reporte General de Productos e Inventario"
              indicadores={kpisProductos}
            />

            <EstadisticasPanel
              titulo="Estadísticas de Inventario"
              destacados={[
                {
                  title: 'Producto Más Costoso',
                  value: statsProd.productoMayorPrecio ? statsProd.productoMayorPrecio.name : 'N/A',
                  subtitle: statsProd.productoMayorPrecio
                    ? `S/ ${Number(statsProd.productoMayorPrecio.unitPrice).toFixed(2)}`
                    : undefined,
                },
                {
                  title: 'Mayor Existencia',
                  value: statsProd.productoMayorStock ? statsProd.productoMayorStock.name : 'N/A',
                  subtitle: statsProd.productoMayorStock
                    ? `${statsProd.productoMayorStock.quantity} ${statsProd.productoMayorStock.mediaUnit || ''}`
                    : undefined,
                },
                {
                  title: 'Precio Promedio',
                  value: `S/ ${statsProd.precioPromedio.toFixed(2)}`,
                  subtitle: 'Por unidad en inventario',
                },
              ]}
              distribuciones={[
                {
                  nombre: 'Distribución por Categorías',
                  items: statsProd.porCategoria.map((c) => ({
                    label: c.categoria,
                    count: c.cantidad,
                    percentage: c.porcentaje,
                    extraInfo: `S/ ${c.valorTotal.toFixed(0)}`,
                    color: Theme.colors.primary,
                  })),
                },
                {
                  nombre: 'Distribución por Unidad de Medida',
                  items: statsProd.porUnidadMedida.map((u) => ({
                    label: u.unidad,
                    count: u.cantidad,
                    percentage: u.porcentaje,
                    color: '#C9A227',
                  })),
                },
              ]}
            />

            <ReporteDetalladoList
              tipo="productos"
              productos={productos}
              categorias={categorias}
            />
          </>
        )}

        {activeTab === 'proveedores' && (
          <>
            <ReporteGeneralCard
              nombreSistema="Los Queens Agro S.A.C."
              subtitulo="Reporte General de Proveedores Homologados"
              indicadores={kpisProveedores}
            />

            <EstadisticasPanel
              titulo="Estadísticas de Abastecimiento"
              destacados={[
                {
                  title: 'Tasa de Operatividad',
                  value: `${statsProv.tasaActividad}%`,
                  subtitle: `${statsProv.activos} de ${statsProv.totalRegistros} proveedores activos`,
                },
                {
                  title: 'Completitud de Contacto',
                  value: `${statsProv.completitudContacto}%`,
                  subtitle: 'Proveedores con teléfono y email',
                },
                {
                  title: 'Proveedor Más Reciente',
                  value: statsProv.proveedorMasReciente
                    ? statsProv.proveedorMasReciente.commercialName
                    : 'N/A',
                  subtitle: statsProv.proveedorMasReciente?.ruc
                    ? `RUC: ${statsProv.proveedorMasReciente.ruc}`
                    : undefined,
                },
              ]}
              distribuciones={[
                {
                  nombre: 'Distribución por Región / Ubigeo',
                  items: statsProv.porRegion.map((r) => ({
                    label: r.region,
                    count: r.cantidad,
                    percentage: r.porcentaje,
                    color: '#2563EB',
                  })),
                },
              ]}
            />

            <ReporteDetalladoList
              tipo="proveedores"
              proveedores={proveedores}
            />
          </>
        )}

        {activeTab === 'personas' && (
          <>
            <ReporteGeneralCard
              nombreSistema="Los Queens Agro S.A.C."
              subtitulo="Reporte General de Usuarios y Personal"
              indicadores={kpisPersonas}
            />

            <EstadisticasPanel
              titulo="Estadísticas de Usuarios"
              destacados={[
                {
                  title: 'Proporción de Clientes',
                  value: `${statsPers.totalRegistros ? Math.round((statsPers.clientes / statsPers.totalRegistros) * 100) : 0}%`,
                  subtitle: `${statsPers.clientes} clientes registrados`,
                },
                {
                  title: 'Personal Administrativo',
                  value: `${statsPers.administradores}`,
                  subtitle: 'Usuarios con privilegios ADM',
                },
                {
                  title: 'Nivel de Actividad',
                  value: `${statsPers.tasaActividad}%`,
                  subtitle: `${statsPers.activos} usuarios con acceso activo`,
                },
              ]}
              distribuciones={[
                {
                  nombre: 'Distribución por Rol de Usuario',
                  items: statsPers.porRol.map((r) => ({
                    label: r.nombreRol,
                    count: r.cantidad,
                    percentage: r.porcentaje,
                    color: r.rol === 'ADM' ? '#8B5CF6' : '#16A34A',
                  })),
                },
                {
                  nombre: 'Distribución por Tipo de Documento',
                  items: statsPers.porTipoDocumento.map((d) => ({
                    label: d.tipo,
                    count: d.cantidad,
                    percentage: d.porcentaje,
                    color: '#0F3D2E',
                  })),
                },
              ]}
            />

            <ReporteDetalladoList
              tipo="personas"
              personas={personas}
            />
          </>
        )}

        {activeTab === 'consolidado' && (
          <>
            <ReporteGeneralCard
              nombreSistema="Los Queens Agro S.A.C."
              subtitulo="Reporte Ejecutivo Consolidado Empresarial"
              indicadores={kpisConsolidado}
            />

            <EstadisticasPanel
              titulo="Semáforo de Gestión Empresarial"
              destacados={[
                {
                  title: 'Patrimonio de Inventario',
                  value: `S/ ${statsProd.valorTotalInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  subtitle: `${statsProd.totalRegistros} productos valorizados`,
                },
                {
                  title: 'Ecosistema de Red',
                  value: `${statsProv.totalRegistros} Prov. / ${statsPers.totalRegistros} Usu.`,
                  subtitle: 'Socios comerciales y usuarios',
                },
                {
                  title: 'Estado de Existencias',
                  value: statsProd.agotados > 0 ? `${statsProd.agotados} Agotados` : 'Óptimo',
                  subtitle: `${statsProd.stockBajo} en nivel de stock bajo`,
                },
              ]}
              distribuciones={[
                {
                  nombre: 'Composición de Entidades en el Sistema',
                  items: [
                    {
                      label: 'Productos en Inventario',
                      count: statsProd.totalRegistros,
                      percentage: statsConsolidado.totalEntidades
                        ? Math.round((statsProd.totalRegistros / statsConsolidado.totalEntidades) * 100)
                        : 0,
                      color: '#16A34A',
                    },
                    {
                      label: 'Proveedores Homologados',
                      count: statsProv.totalRegistros,
                      percentage: statsConsolidado.totalEntidades
                        ? Math.round((statsProv.totalRegistros / statsConsolidado.totalEntidades) * 100)
                        : 0,
                      color: '#2563EB',
                    },
                    {
                      label: 'Usuarios y Clientes',
                      count: statsPers.totalRegistros,
                      percentage: statsConsolidado.totalEntidades
                        ? Math.round((statsPers.totalRegistros / statsConsolidado.totalEntidades) * 100)
                        : 0,
                      color: '#8B5CF6',
                    },
                  ],
                },
              ]}
            />

            {/* Listas rápidas consolidadas */}
            <ReporteDetalladoList
              tipo="productos"
              productos={productos}
              categorias={categorias}
            />
          </>
        )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    gap: 14,
    maxWidth: 480,
    padding: 16,
    width: '100%',
  },
  contentDesktop: {
    maxWidth: 1200,
    padding: 32,
  },
  refreshBtn: {
    backgroundColor: Theme.colors.primary,
    padding: 9,
    borderRadius: 8,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  offlineBannerText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    flex: 1,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 7,
  },
  tabButtonActive: {
    backgroundColor: '#0F3D2E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  exportSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  exportTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
  },
  exportBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  mobileHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 2,
  },
  mobileHeaderInfo: {
    flex: 1,
    paddingRight: 10,
  },
  mobileHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F3D2E',
    letterSpacing: -0.3,
  },
  mobileHeaderSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  mobileRefreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F5EC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C7E4D0',
  },
  tabGridMobile: {
    gap: 8,
  },
  tabRowMobile: {
    flexDirection: 'row',
    gap: 8,
  },
  tabButtonMobile: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  tabButtonActiveMobile: {
    backgroundColor: '#0F3D2E',
    borderColor: '#0F3D2E',
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabTextMobile: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  tabTextActiveMobile: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  mobileExportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  mobileExportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileExportIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E8F5EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileExportTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  mobileExportSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  mobileExportBadge: {
    backgroundColor: '#EDF2EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  mobileExportBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F3D2E',
  },
  mobileExportButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mobileExportBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  mobileExportBtnPdf: {
    backgroundColor: '#DC2626',
    shadowColor: '#DC2626',
  },
  mobileExportBtnExcel: {
    backgroundColor: '#16A34A',
    shadowColor: '#16A34A',
  },
  mobileExportBtnCsv: {
    backgroundColor: '#2563EB',
    shadowColor: '#2563EB',
  },
  mobileExportBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12.5,
  },
});

