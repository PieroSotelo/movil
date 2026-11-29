import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { DetailedReportList, GeneralReportCard, type KpiItem, StatisticsPanel } from '@/components/reports';
import { colors } from '@/constants/colors';
import { APP_NAME, APP_SUFFIX } from '@/constants/config';
import { THEME } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { type ExportFormat, type ReportTab, useReportExport } from '@/hooks/use-report-export';
import { useResource } from '@/hooks/use-resource';
import {
  calculateConsolidatedStats,
  calculatePersonStats,
  calculateProductStats,
  calculateSupplierStats,
  DataSyncService,
} from '@/services/reports';
import type { Category, Person, Product, Supplier } from '@/types';

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_SUPPLIERS: Supplier[] = [];
const EMPTY_PEOPLE: Person[] = [];
const EMPTY_CATEGORIES: Category[] = [];
const COMPANY_FULL_NAME = `${APP_NAME} ${APP_SUFFIX}`;

export default function ReportsScreen() {
  const [activeTab, setActiveTab] = useState<ReportTab>('products');
  const { exporting, exportReport } = useReportExport();
  const reportResource = useResource(DataSyncService.loadAllReportData);
  const reportData = reportResource.data;
  const products = reportData?.products ?? EMPTY_PRODUCTS;
  const suppliers = reportData?.suppliers ?? EMPTY_SUPPLIERS;
  const people = reportData?.people ?? EMPTY_PEOPLE;
  const categories = reportData?.categories ?? EMPTY_CATEGORIES;
  const isOffline = reportData?.isOffline ?? false;
  const loading = reportResource.loading;
  const loadData = reportResource.reload;
  const { isDesktop } = useBreakpoint();

  const productStats = useMemo(
    () => calculateProductStats(products, categories),
    [products, categories]
  );
  const supplierStats = useMemo(
    () => calculateSupplierStats(suppliers),
    [suppliers]
  );
  const personStats = useMemo(
    () => calculatePersonStats(people),
    [people]
  );
  const consolidatedStats = useMemo(
    () => calculateConsolidatedStats(products, suppliers, people, categories),
    [products, suppliers, people, categories]
  );

  const handleExport = (format: ExportFormat) => {
    void exportReport(activeTab, format, { products, suppliers, people, categories });
  };

  const productKpis: KpiItem[] = [
    { value: productStats.totalRecords, label: 'Total Productos', color: colors.infoBright },
    { value: productStats.available, label: 'En Stock (>5)', color: colors.successBright, sublabel: 'Existencias óptimas' },
    { value: productStats.lowStock, label: `Stock Bajo (≤${productStats.lowStockThreshold})`, color: colors.warningAccent, sublabel: 'Alerta reposición' },
    { value: productStats.outOfStock, label: 'Agotados (0)', color: colors.dangerBright, sublabel: 'Quiebre de inventario' },
    { value: `S/ ${productStats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, label: 'Valor Inventario', color: colors.primary },
    { value: productStats.active, label: 'Registros Activos', color: colors.tealAccent },
  ];

  const supplierKpis: KpiItem[] = [
    { value: supplierStats.totalRecords, label: 'Total Proveedores', color: colors.infoBright },
    { value: supplierStats.active, label: 'Proveedores Activos', color: colors.successBright },
    { value: `${supplierStats.activityRate}%`, label: 'Tasa Homologación', color: colors.tealAccent, sublabel: 'En operación' },
    { value: supplierStats.withPhone, label: 'Con Teléfono', color: colors.purpleAccent },
    { value: supplierStats.withEmail, label: 'Con Correo', color: colors.pinkAccent },
    { value: `${supplierStats.contactCompleteness}%`, label: 'Contacto Completo', color: colors.primary },
  ];

  const personKpis: KpiItem[] = [
    { value: personStats.totalRecords, label: 'Total Usuarios', color: colors.infoBright },
    { value: personStats.clients, label: 'Clientes Agrícolas', color: colors.successBright },
    { value: personStats.administrators, label: 'Administradores', color: colors.purpleAccent },
    { value: personStats.active, label: 'Usuarios Activos', color: colors.tealAccent },
    { value: personStats.withDni, label: 'Documentos DNI', color: colors.warningAccent },
    { value: personStats.withCe, label: 'Carné Extranjería', color: colors.textSlateMuted },
  ];

  const consolidatedKpis: KpiItem[] = [
    { value: consolidatedStats.totalEntities, label: 'Total Entidades', color: colors.primary },
    { value: `S/ ${productStats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, label: 'Valor Inventario', color: colors.successBright },
    { value: `${productStats.totalRecords} ítems`, label: 'Catálogo Productos', color: colors.infoBright },
    { value: `${supplierStats.active} de ${supplierStats.totalRecords}`, label: 'Proveedores Activos', color: colors.warningAccent },
    { value: `${personStats.clients} Clientes`, label: 'Padrón Clientes', color: colors.purpleAccent },
    { value: `${personStats.administrators} Admin`, label: 'Equipo Gestión', color: colors.tealAccent },
  ];

  const tabLabel =
    activeTab === 'products'
      ? 'PRODUCTOS'
      : activeTab === 'suppliers'
      ? 'PROVEEDORES'
      : activeTab === 'people'
      ? 'PERSONAS'
      : 'CONSOLIDADO';

  return (
    <ScreenContainer>
      <TopBar
        title="Módulo de Reportes"
        subtitle="Analítica ejecutiva, estadísticas y exportación"
        rightElement={
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={loadData}
            accessibilityRole="button"
            accessibilityLabel="Actualizar reportes"
          >
            <Ionicons name="refresh" size={18} color={colors.textOnDark} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadData}
            tintColor={THEME.colors.primary}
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
            {isOffline && (
              <View style={styles.offlineBanner}>
                <Ionicons name="cloud-offline-outline" size={18} color={colors.warningText} />
                <Text style={styles.offlineBannerText}>
                  Modo sin conexión: Reporte calculado con datos locales sincronizados.
                </Text>
              </View>
            )}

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
                  accessibilityRole="button"
                  accessibilityLabel="Actualizar reportes"
                  activeOpacity={0.7}
                >
                  <Ionicons name="refresh" size={17} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {isDesktop ? (
              <View style={styles.tabSelector}>
                <Pressable
                  style={[styles.tabButton, activeTab === 'products' && styles.tabButtonActive]}
                  onPress={() => setActiveTab('products')}
                  accessibilityRole="tab"
                  accessibilityLabel="Reportes de Productos"
                  accessibilityState={{ selected: activeTab === 'products' }}
                >
                  <Ionicons
                    name="leaf"
                    size={15}
                    color={activeTab === 'products' ? colors.textOnDark : colors.textSlate}
                  />
                  <Text style={[styles.tabText, activeTab === 'products' && styles.tabTextActive]}>
                    Productos
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.tabButton, activeTab === 'suppliers' && styles.tabButtonActive]}
                  onPress={() => setActiveTab('suppliers')}
                  accessibilityRole="tab"
                  accessibilityLabel="Reportes de Proveedores"
                  accessibilityState={{ selected: activeTab === 'suppliers' }}
                >
                  <Ionicons
                    name="storefront"
                    size={15}
                    color={activeTab === 'suppliers' ? colors.textOnDark : colors.textSlate}
                  />
                  <Text style={[styles.tabText, activeTab === 'suppliers' && styles.tabTextActive]}>
                    Proveedores
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.tabButton, activeTab === 'people' && styles.tabButtonActive]}
                  onPress={() => setActiveTab('people')}
                  accessibilityRole="tab"
                  accessibilityLabel="Reportes de Personas"
                  accessibilityState={{ selected: activeTab === 'people' }}
                >
                  <Ionicons
                    name="people"
                    size={15}
                    color={activeTab === 'people' ? colors.textOnDark : colors.textSlate}
                  />
                  <Text style={[styles.tabText, activeTab === 'people' && styles.tabTextActive]}>
                    Personas
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.tabButton, activeTab === 'consolidated' && styles.tabButtonActive]}
                  onPress={() => setActiveTab('consolidated')}
                  accessibilityRole="tab"
                  accessibilityLabel="Reporte Global Consolidado"
                  accessibilityState={{ selected: activeTab === 'consolidated' }}
                >
                  <Ionicons
                    name="bar-chart"
                    size={15}
                    color={activeTab === 'consolidated' ? colors.textOnDark : colors.textSlate}
                  />
                  <Text style={[styles.tabText, activeTab === 'consolidated' && styles.tabTextActive]}>
                    Global
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.tabGridMobile}>
                <View style={styles.tabRowMobile}>
                  <Pressable
                    style={[styles.tabButtonMobile, activeTab === 'products' && styles.tabButtonActiveMobile]}
                    onPress={() => setActiveTab('products')}
                    accessibilityRole="tab"
                    accessibilityLabel="Reportes de Productos"
                    accessibilityState={{ selected: activeTab === 'products' }}
                  >
                    <Ionicons
                      name="leaf"
                      size={16}
                      color={activeTab === 'products' ? colors.textOnDark : colors.primary}
                    />
                    <Text style={[styles.tabTextMobile, activeTab === 'products' && styles.tabTextActiveMobile]}>
                      Productos
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[styles.tabButtonMobile, activeTab === 'suppliers' && styles.tabButtonActiveMobile]}
                    onPress={() => setActiveTab('suppliers')}
                    accessibilityRole="tab"
                    accessibilityLabel="Reportes de Proveedores"
                    accessibilityState={{ selected: activeTab === 'suppliers' }}
                  >
                    <Ionicons
                      name="storefront"
                      size={16}
                      color={activeTab === 'suppliers' ? colors.textOnDark : colors.primary}
                    />
                    <Text style={[styles.tabTextMobile, activeTab === 'suppliers' && styles.tabTextActiveMobile]}>
                      Proveedores
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.tabRowMobile}>
                  <Pressable
                    style={[styles.tabButtonMobile, activeTab === 'people' && styles.tabButtonActiveMobile]}
                    onPress={() => setActiveTab('people')}
                    accessibilityRole="tab"
                    accessibilityLabel="Reportes de Personas"
                    accessibilityState={{ selected: activeTab === 'people' }}
                  >
                    <Ionicons
                      name="people"
                      size={16}
                      color={activeTab === 'people' ? colors.textOnDark : colors.primary}
                    />
                    <Text style={[styles.tabTextMobile, activeTab === 'people' && styles.tabTextActiveMobile]}>
                      Personas
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[styles.tabButtonMobile, activeTab === 'consolidated' && styles.tabButtonActiveMobile]}
                    onPress={() => setActiveTab('consolidated')}
                    accessibilityRole="tab"
                    accessibilityLabel="Reporte Global Consolidado"
                    accessibilityState={{ selected: activeTab === 'consolidated' }}
                  >
                    <Ionicons
                      name="bar-chart"
                      size={16}
                      color={activeTab === 'consolidated' ? colors.textOnDark : colors.primary}
                    />
                    <Text style={[styles.tabTextMobile, activeTab === 'consolidated' && styles.tabTextActiveMobile]}>
                      Global
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {isDesktop ? (
              <View style={styles.exportSection}>
                <Text style={styles.exportTitle}>Exportar Reporte ({tabLabel}):</Text>
                <View style={styles.exportRow}>
                  <TouchableOpacity
                    style={[styles.exportBtn, { backgroundColor: colors.dangerBright }]}
                    onPress={() => handleExport('PDF')}
                    disabled={exporting !== null}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en PDF"
                  >
                    {exporting === 'PDF' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <View style={styles.exportBtnContent}>
                        <Ionicons name="document-text" size={16} color={colors.textOnDark} />
                        <Text style={styles.exportBtnText}>PDF</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.exportBtn, { backgroundColor: colors.successBright }]}
                    onPress={() => handleExport('EXCEL')}
                    disabled={exporting !== null}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en Excel"
                  >
                    {exporting === 'EXCEL' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <View style={styles.exportBtnContent}>
                        <Ionicons name="grid" size={16} color={colors.textOnDark} />
                        <Text style={styles.exportBtnText}>Excel</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.exportBtn, { backgroundColor: colors.infoBright }]}
                    onPress={() => handleExport('CSV')}
                    disabled={exporting !== null}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en CSV"
                  >
                    {exporting === 'CSV' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <View style={styles.exportBtnContent}>
                        <Ionicons name="code-download" size={16} color={colors.textOnDark} />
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
                    <Ionicons name="download-outline" size={16} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mobileExportTitle}>Exportar Reporte</Text>
                    <Text style={styles.mobileExportSubtitle}>
                      {activeTab === 'products'
                        ? 'Catálogo e Inventario'
                        : activeTab === 'suppliers'
                        ? 'Proveedores Homologados'
                        : activeTab === 'people'
                        ? 'Personal y Usuarios'
                        : 'Resumen Consolidado'}
                    </Text>
                  </View>
                  <View style={styles.mobileExportBadge}>
                    <Text style={styles.mobileExportBadgeText}>{tabLabel}</Text>
                  </View>
                </View>

                <View style={styles.mobileExportButtonsRow}>
                  <TouchableOpacity
                    style={[styles.mobileExportBtn, styles.mobileExportBtnPdf]}
                    onPress={() => handleExport('PDF')}
                    disabled={exporting !== null}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en PDF"
                  >
                    {exporting === 'PDF' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <>
                        <Ionicons name="document-text" size={16} color={colors.textOnDark} />
                        <Text style={styles.mobileExportBtnText}>PDF</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.mobileExportBtn, styles.mobileExportBtnExcel]}
                    onPress={() => handleExport('EXCEL')}
                    disabled={exporting !== null}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en Excel"
                  >
                    {exporting === 'EXCEL' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <>
                        <Ionicons name="grid" size={16} color={colors.textOnDark} />
                        <Text style={styles.mobileExportBtnText}>Excel</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.mobileExportBtn, styles.mobileExportBtnCsv]}
                    onPress={() => handleExport('CSV')}
                    disabled={exporting !== null}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Exportar reporte en CSV"
                  >
                    {exporting === 'CSV' ? (
                      <ActivityIndicator color={colors.textOnDark} size="small" />
                    ) : (
                      <>
                        <Ionicons name="code-download" size={16} color={colors.textOnDark} />
                        <Text style={styles.mobileExportBtnText}>CSV</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {activeTab === 'products' && (
              <>
                <GeneralReportCard
                  systemName={COMPANY_FULL_NAME}
                  subtitle="Reporte General de Productos e Inventario"
                  indicators={productKpis}
                />

                <StatisticsPanel
                  title="Estadísticas de Inventario"
                  highlights={[
                    {
                      title: 'Producto Más Costoso',
                      value: productStats.highestPricedProduct ? productStats.highestPricedProduct.name : 'N/A',
                      subtitle: productStats.highestPricedProduct
                        ? `S/ ${Number(productStats.highestPricedProduct.unitPrice).toFixed(2)}`
                        : undefined,
                    },
                    {
                      title: 'Mayor Existencia',
                      value: productStats.highestStockProduct ? productStats.highestStockProduct.name : 'N/A',
                      subtitle: productStats.highestStockProduct
                        ? `${productStats.highestStockProduct.quantity} ${productStats.highestStockProduct.mediaUnit || ''}`
                        : undefined,
                    },
                    {
                      title: 'Precio Promedio',
                      value: `S/ ${productStats.averagePrice.toFixed(2)}`,
                      subtitle: 'Por unidad en inventario',
                    },
                  ]}
                  distributions={[
                    {
                      name: 'Distribución por Categorías',
                      items: productStats.byCategory.map((c) => ({
                        label: c.category,
                        count: c.count,
                        percentage: c.percentage,
                        extraInfo: `S/ ${c.totalValue.toFixed(0)}`,
                        color: THEME.colors.primary,
                      })),
                    },
                    {
                      name: 'Distribución por Unidad de Medida',
                      items: productStats.byMediaUnit.map((u) => ({
                        label: u.unit,
                        count: u.count,
                        percentage: u.percentage,
                        color: colors.brandGold,
                      })),
                    },
                  ]}
                />

                <DetailedReportList
                  type="products"
                  products={products}
                  categories={categories}
                />
              </>
            )}

            {activeTab === 'suppliers' && (
              <>
                <GeneralReportCard
                  systemName={COMPANY_FULL_NAME}
                  subtitle="Reporte General de Proveedores Homologados"
                  indicators={supplierKpis}
                />

                <StatisticsPanel
                  title="Estadísticas de Abastecimiento"
                  highlights={[
                    {
                      title: 'Tasa de Operatividad',
                      value: `${supplierStats.activityRate}%`,
                      subtitle: `${supplierStats.active} de ${supplierStats.totalRecords} proveedores activos`,
                    },
                    {
                      title: 'Completitud de Contacto',
                      value: `${supplierStats.contactCompleteness}%`,
                      subtitle: 'Proveedores con teléfono y email',
                    },
                    {
                      title: 'Proveedor Más Reciente',
                      value: supplierStats.mostRecentSupplier
                        ? supplierStats.mostRecentSupplier.commercialName
                        : 'N/A',
                      subtitle: supplierStats.mostRecentSupplier?.ruc
                        ? `RUC: ${supplierStats.mostRecentSupplier.ruc}`
                        : undefined,
                    },
                  ]}
                  distributions={[
                    {
                      name: 'Distribución por Región / Ubigeo',
                      items: supplierStats.byRegion.map((r) => ({
                        label: r.region,
                        count: r.count,
                        percentage: r.percentage,
                        color: colors.infoBright,
                      })),
                    },
                  ]}
                />

                <DetailedReportList
                  type="suppliers"
                  suppliers={suppliers}
                />
              </>
            )}

            {activeTab === 'people' && (
              <>
                <GeneralReportCard
                  systemName={COMPANY_FULL_NAME}
                  subtitle="Reporte General de Usuarios y Personal"
                  indicators={personKpis}
                />

                <StatisticsPanel
                  title="Estadísticas de Usuarios"
                  highlights={[
                    {
                      title: 'Proporción de Clientes',
                      value: `${personStats.totalRecords ? Math.round((personStats.clients / personStats.totalRecords) * 100) : 0}%`,
                      subtitle: `${personStats.clients} clientes registrados`,
                    },
                    {
                      title: 'Personal Administrativo',
                      value: `${personStats.administrators}`,
                      subtitle: 'Usuarios con privilegios ADM',
                    },
                    {
                      title: 'Nivel de Actividad',
                      value: `${personStats.activityRate}%`,
                      subtitle: `${personStats.active} usuarios con acceso activo`,
                    },
                  ]}
                  distributions={[
                    {
                      name: 'Distribución por Rol de Usuario',
                      items: personStats.byRole.map((r) => ({
                        label: r.roleName,
                        count: r.count,
                        percentage: r.percentage,
                        color: r.role === 'ADM' ? colors.purpleAccent : colors.successBright,
                      })),
                    },
                    {
                      name: 'Distribución por Tipo de Documento',
                      items: personStats.byDocumentType.map((d) => ({
                        label: d.documentType,
                        count: d.count,
                        percentage: d.percentage,
                        color: colors.primary,
                      })),
                    },
                  ]}
                />

                <DetailedReportList
                  type="people"
                  people={people}
                />
              </>
            )}

            {activeTab === 'consolidated' && (
              <>
                <GeneralReportCard
                  systemName={COMPANY_FULL_NAME}
                  subtitle="Reporte Ejecutivo Consolidado Empresarial"
                  indicators={consolidatedKpis}
                />

                <StatisticsPanel
                  title="Semáforo de Gestión Empresarial"
                  highlights={[
                    {
                      title: 'Patrimonio de Inventario',
                      value: `S/ ${productStats.totalInventoryValue.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                      subtitle: `${productStats.totalRecords} productos valorizados`,
                    },
                    {
                      title: 'Ecosistema de Red',
                      value: `${supplierStats.totalRecords} Prov. / ${personStats.totalRecords} Usu.`,
                      subtitle: 'Socios comerciales y usuarios',
                    },
                    {
                      title: 'Estado de Existencias',
                      value: productStats.outOfStock > 0 ? `${productStats.outOfStock} Agotados` : 'Óptimo',
                      subtitle: `${productStats.lowStock} en nivel de stock bajo`,
                    },
                  ]}
                  distributions={[
                    {
                      name: 'Composición de Entidades en el Sistema',
                      items: [
                        {
                          label: 'Productos en Inventario',
                          count: productStats.totalRecords,
                          percentage: consolidatedStats.totalEntities
                            ? Math.round((productStats.totalRecords / consolidatedStats.totalEntities) * 100)
                            : 0,
                          color: colors.successBright,
                        },
                        {
                          label: 'Proveedores Homologados',
                          count: supplierStats.totalRecords,
                          percentage: consolidatedStats.totalEntities
                            ? Math.round((supplierStats.totalRecords / consolidatedStats.totalEntities) * 100)
                            : 0,
                          color: colors.infoBright,
                        },
                        {
                          label: 'Usuarios y Clientes',
                          count: personStats.totalRecords,
                          percentage: consolidatedStats.totalEntities
                            ? Math.round((personStats.totalRecords / consolidatedStats.totalEntities) * 100)
                            : 0,
                          color: colors.purpleAccent,
                        },
                      ],
                    },
                  ]}
                />

                <DetailedReportList
                  type="products"
                  products={products}
                  categories={categories}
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
    backgroundColor: THEME.colors.primary,
    padding: 9,
    borderRadius: 8,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  offlineBannerText: {
    fontSize: 11,
    color: colors.warningText,
    fontWeight: '600',
    flex: 1,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: colors.borderSlate,
    padding: 4,
    borderRadius: 10,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSlate,
  },
  tabTextActive: {
    color: colors.textOnDark,
  },
  exportSection: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSlate,
    gap: 10,
  },
  exportTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSlateDark,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 10,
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
    color: colors.textOnDark,
    fontWeight: '700',
    fontSize: 12,
  },
  mobileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSlate,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  mobileHeaderInfo: {
    flex: 1,
  },
  mobileHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.primary,
  },
  mobileHeaderSubtitle: {
    fontSize: 11,
    color: colors.textSlateMuted,
    fontWeight: '500',
    marginTop: 1,
  },
  mobileRefreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSuccessTint,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.surface,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSlate,
  },
  tabButtonActiveMobile: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabTextMobile: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSlate,
  },
  tabTextActiveMobile: {
    color: colors.textOnDark,
  },
  mobileExportCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.borderSlate,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
    gap: 11,
  },
  mobileExportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileExportIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileExportTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textHeading,
  },
  mobileExportSubtitle: {
    fontSize: 11,
    color: colors.textSlateMuted,
    marginTop: 1,
  },
  mobileExportBadge: {
    backgroundColor: colors.surfaceIconMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mobileExportBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primary,
  },
  mobileExportButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mobileExportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  mobileExportBtnPdf: {
    backgroundColor: colors.dangerBright,
    shadowColor: colors.dangerBright,
  },
  mobileExportBtnExcel: {
    backgroundColor: colors.successBright,
    shadowColor: colors.successBright,
  },
  mobileExportBtnCsv: {
    backgroundColor: colors.infoBright,
    shadowColor: colors.infoBright,
  },
  mobileExportBtnText: {
    color: colors.textOnDark,
    fontWeight: '800',
    fontSize: 12,
  },
});
