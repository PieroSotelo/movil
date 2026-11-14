import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import ScreenContainer from '@/components/screen-container';
import TopBar from '@/components/top-bar';
import { EstadisticasPanel } from '@/components/reportes/EstadisticasPanel';
import { ReporteDetalladoList } from '@/components/reportes/ReporteDetalladoList';
import { KpiItem, ReporteGeneralCard } from '@/components/reportes/ReporteGeneralCard';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { Category, Person, Product, Supplier } from '@/services';
import {
  exportarReporteConsolidadoCSV,
  exportarReportePersonasCSV,
  exportarReporteProductosCSV,
  exportarReporteProveedoresCSV,
} from '@/services/reportes/csvExportService';
import { DataSyncService } from '@/services/reportes/dataSyncService';
import {
  calcularEstadisticasConsolidadas,
  calcularEstadisticasPersonas,
  calcularEstadisticasProductos,
  calcularEstadisticasProveedores,
} from '@/services/reportes/estadisticasService';
import {
  exportarReporteConsolidadoExcel,
  exportarReportePersonasExcel,
  exportarReporteProductosExcel,
  exportarReporteProveedoresExcel,
} from '@/services/reportes/excelExportService';
import {
  exportarReporteConsolidadoPDF,
  exportarReportePersonasPDF,
  exportarReporteProductosPDF,
  exportarReporteProveedoresPDF,
} from '@/services/reportes/pdfExportService';

type PestañaReporte = 'productos' | 'proveedores' | 'personas' | 'consolidado';

export default function ReportesScreen() {
  const [pestaña, setPestaña] = useState<PestañaReporte>('productos');
  const [productos, setProductos] = useState<Product[]>([]);
  const [proveedores, setProveedores] = useState<Supplier[]>([]);
  const [personas, setPersonas] = useState<Person[]>([]);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [exportando, setExportando] = useState<'PDF' | 'EXCEL' | 'CSV' | null>(null);

  const { isDesktop } = useBreakpoint();

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const bundle = await DataSyncService.loadAllReportData();
      setProductos(bundle.productos);
      setProveedores(bundle.proveedores);
      setPersonas(bundle.personas);
      setCategorias(bundle.categorias);
      setIsOffline(bundle.isOffline);
    } catch {
      Alert.alert('Aviso', 'Se cargaron los datos almacenados en el dispositivo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, [cargarDatos]);

  // Cálculos estadísticos reactivos
  const statsProd = useMemo(
    () => calcularEstadisticasProductos(productos, categorias),
    [productos, categorias]
  );
  const statsProv = useMemo(
    () => calcularEstadisticasProveedores(proveedores),
    [proveedores]
  );
  const statsPers = useMemo(
    () => calcularEstadisticasPersonas(personas),
    [personas]
  );
  const statsConsolidado = useMemo(
    () => calcularEstadisticasConsolidadas(productos, proveedores, personas, categorias),
    [productos, proveedores, personas, categorias]
  );

  // Manejo de exportación
  const manejarExportacion = async (formato: 'PDF' | 'EXCEL' | 'CSV') => {
    setExportando(formato);
    try {
      if (pestaña === 'productos') {
        if (formato === 'PDF') await exportarReporteProductosPDF(productos, categorias);
        else if (formato === 'EXCEL') await exportarReporteProductosExcel(productos, categorias);
        else await exportarReporteProductosCSV(productos, categorias);
      } else if (pestaña === 'proveedores') {
        if (formato === 'PDF') await exportarReporteProveedoresPDF(proveedores);
        else if (formato === 'EXCEL') await exportarReporteProveedoresExcel(proveedores);
        else await exportarReporteProveedoresCSV(proveedores);
      } else if (pestaña === 'personas') {
        if (formato === 'PDF') await exportarReportePersonasPDF(personas);
        else if (formato === 'EXCEL') await exportarReportePersonasExcel(personas);
        else await exportarReportePersonasCSV(personas);
      } else {
        // Consolidado
        if (formato === 'PDF') await exportarReporteConsolidadoPDF(productos, proveedores, personas, categorias);
        else if (formato === 'EXCEL') await exportarReporteConsolidadoExcel(productos, proveedores, personas, categorias);
        else await exportarReporteConsolidadoCSV(productos, proveedores, personas);
      }

      if (Platform.OS !== 'web') {
        Alert.alert('Éxito', `Reporte en formato ${formato} preparado correctamente.`);
      }
    } catch (err: unknown) {
      Alert.alert(
        'Error al exportar',
        err instanceof Error ? err.message : 'No se pudo generar el archivo de reporte.'
      );
    } finally {
      setExportando(null);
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
            onPress={cargarDatos}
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
            onRefresh={cargarDatos}
            tintColor={Theme.colors.primary}
          />
        }
      >
        {/* Banner de Modo Offline si aplica */}
        {isOffline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={18} color="#92400E" />
            <Text style={styles.offlineBannerText}>
              Modo sin conexión: Reporte calculado con datos locales sincronizados.
            </Text>
          </View>
        )}

        {/* SELECTOR DE ENTIDAD / PESTAÑAS */}
        <View style={styles.tabSelector}>
          <Pressable
            style={[styles.tabButton, pestaña === 'productos' && styles.tabButtonActive]}
            onPress={() => setPestaña('productos')}
          >
            <Ionicons
              name="leaf"
              size={15}
              color={pestaña === 'productos' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={[styles.tabText, pestaña === 'productos' && styles.tabTextActive]}
            >
              Productos
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabButton, pestaña === 'proveedores' && styles.tabButtonActive]}
            onPress={() => setPestaña('proveedores')}
          >
            <Ionicons
              name="storefront"
              size={15}
              color={pestaña === 'proveedores' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={[styles.tabText, pestaña === 'proveedores' && styles.tabTextActive]}
            >
              Proveedores
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabButton, pestaña === 'personas' && styles.tabButtonActive]}
            onPress={() => setPestaña('personas')}
          >
            <Ionicons
              name="people"
              size={15}
              color={pestaña === 'personas' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={[styles.tabText, pestaña === 'personas' && styles.tabTextActive]}
            >
              Personas
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabButton, pestaña === 'consolidado' && styles.tabButtonActive]}
            onPress={() => setPestaña('consolidado')}
          >
            <Ionicons
              name="bar-chart"
              size={15}
              color={pestaña === 'consolidado' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={[styles.tabText, pestaña === 'consolidado' && styles.tabTextActive]}
            >
              Global
            </Text>
          </Pressable>
        </View>

        {/* BARRA DE BOTONES DE EXPORTACIÓN */}
        <View style={styles.exportSection}>
          <Text style={styles.exportTitle}>Exportar Reporte ({pestaña.toUpperCase()}):</Text>
          <View style={styles.exportRow}>
            {/* Botón PDF */}
            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: '#DC2626' }]}
              onPress={() => manejarExportacion('PDF')}
              disabled={exportando !== null}
            >
              {exportando === 'PDF' ? (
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
              onPress={() => manejarExportacion('EXCEL')}
              disabled={exportando !== null}
            >
              {exportando === 'EXCEL' ? (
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
              onPress={() => manejarExportacion('CSV')}
              disabled={exportando !== null}
            >
              {exportando === 'CSV' ? (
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

        {/* CONTENIDO SEGÚN LA PESTAÑA */}
        {pestaña === 'productos' && (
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

        {pestaña === 'proveedores' && (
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

        {pestaña === 'personas' && (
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

        {pestaña === 'consolidado' && (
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
});

