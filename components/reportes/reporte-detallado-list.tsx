import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Theme } from '@/constants/theme';
import type { Category, Person, Product, Supplier } from '@/types';

export type DetailedReportEntityType = 'products' | 'suppliers' | 'people' | 'productos' | 'proveedores' | 'personas';
export type ReporteEntidadTipo = DetailedReportEntityType;

export interface DetailedReportListProps {
  type?: DetailedReportEntityType;
  tipo: ReporteEntidadTipo;
  productos?: Product[];
  proveedores?: Supplier[];
  personas?: Person[];
  categorias?: Category[];
}

export const ReporteDetalladoList: React.FC<DetailedReportListProps> = ({
  type,

  tipo = (type || 'productos') as ReporteEntidadTipo,
  productos = [],
  proveedores = [],
  personas = [],
  categorias = [],
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroChip, setFiltroChip] = useState('Todos');

  const catMap = useMemo(() => {
    const map = new Map<string, string>();
    categorias.forEach((c) => {
      if (c.id && c.name) map.set(c.id, c.name);
    });
    return map;
  }, [categorias]);

  // Chips dinámicos según el tipo de entidad
  const chips = useMemo(() => {
    if (tipo === 'productos') {
      return ['Todos', 'Activos', 'Inactivos', 'Stock Bajo', 'Agotados'];
    }
    if (tipo === 'proveedores') {
      return ['Todos', 'Activos', 'Inactivos', 'Con Teléfono', 'Con Correo'];
    }
    return ['Todos', 'Clientes', 'Administradores', 'Activos', 'Inactivos'];
  }, [tipo]);

  // Filtrado de Productos
  const productosFiltrados = useMemo(() => {
    if (tipo !== 'productos') return [];
    return productos.filter((item) => {
      const q = busqueda.toLowerCase();
      const matchTexto =
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.id || '').toLowerCase().includes(q);

      const stock = Number(item.quantity) || 0;
      let matchChip = true;
      if (filtroChip === 'Activos') matchChip = item.state === 'A';
      else if (filtroChip === 'Inactivos') matchChip = item.state !== 'A';
      else if (filtroChip === 'Stock Bajo') matchChip = stock > 0 && stock <= 5;
      else if (filtroChip === 'Agotados') matchChip = stock === 0;

      return matchTexto && matchChip;
    });
  }, [tipo, productos, busqueda, filtroChip]);

  // Filtrado de Proveedores
  const proveedoresFiltrados = useMemo(() => {
    if (tipo !== 'proveedores') return [];
    return proveedores.filter((item) => {
      const q = busqueda.toLowerCase();
      const matchTexto =
        (item.commercialName || '').toLowerCase().includes(q) ||
        (item.ruc || '').includes(q) ||
        (item.address || '').toLowerCase().includes(q);

      let matchChip = true;
      if (filtroChip === 'Activos') matchChip = item.state === 'A';
      else if (filtroChip === 'Inactivos') matchChip = item.state !== 'A';
      else if (filtroChip === 'Con Teléfono') matchChip = !!item.phone && item.phone.trim().length > 0;
      else if (filtroChip === 'Con Correo') matchChip = !!item.email && item.email.trim().length > 0;

      return matchTexto && matchChip;
    });
  }, [tipo, proveedores, busqueda, filtroChip]);

  // Filtrado de Personas
  const personasFiltradas = useMemo(() => {
    if (tipo !== 'personas') return [];
    return personas.filter((item) => {
      const q = busqueda.toLowerCase();
      const matchTexto =
        (item.name || '').toLowerCase().includes(q) ||
        (item.lastName || '').toLowerCase().includes(q) ||
        (item.documentNumber || '').includes(q) ||
        (item.email || '').toLowerCase().includes(q);

      let matchChip = true;
      const rol = (item.role || '').toUpperCase();
      if (filtroChip === 'Clientes') matchChip = rol === 'CLI' || !rol.startsWith('ADM');
      else if (filtroChip === 'Administradores') matchChip = rol.startsWith('ADM');
      else if (filtroChip === 'Activos') matchChip = item.state === 'A';
      else if (filtroChip === 'Inactivos') matchChip = item.state !== 'A';

      return matchTexto && matchChip;
    });
  }, [tipo, personas, busqueda, filtroChip]);

  const totalFiltrados =
    tipo === 'productos'
      ? productosFiltrados.length
      : tipo === 'proveedores'
      ? proveedoresFiltrados.length
      : personasFiltradas.length;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Reporte Detallado ({totalFiltrados} {totalFiltrados === 1 ? 'registro' : 'registros'})
      </Text>

      {/* Buscador reactivo */}
      <TextInput
        style={styles.input}
        placeholder={
          tipo === 'productos'
            ? 'Buscar por producto o código...'
            : tipo === 'proveedores'
            ? 'Buscar por proveedor o RUC...'
            : 'Buscar por nombre o documento...'
        }
        placeholderTextColor="#94A3B8"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      {/* Chips de filtro */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {chips.map((chip) => {
          const isActive = filtroChip === chip;
          return (
            <TouchableOpacity
              key={chip}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setFiltroChip(chip)}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* TABLA: PRODUCTOS */}
      {tipo === 'productos' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Producto</Text>
            <Text style={[styles.th, { flex: 1.1, textAlign: 'right' }]}>Precio</Text>
            <Text style={[styles.th, { flex: 0.9, textAlign: 'right' }]}>Stock</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {productosFiltrados.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron productos coincidentes.</Text>
          ) : (
            productosFiltrados.map((item, index) => {
              const catName =
                (item.categoryId && catMap.get(item.categoryId)) || item.categoryId || 'General';
              const stock = Number(item.quantity) || 0;
              const precio = Number(item.unitPrice) || 0;
              const isActivo = item.state === 'A';

              return (
                <View
                  key={item.id}
                  style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
                >
                  <View style={{ flex: 2.2 }}>
                    <Text style={styles.nameText} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.subText} numberOfLines={1}>
                      {catName} • {item.mediaUnit || '-'}
                    </Text>
                  </View>
                  <Text style={[styles.td, { flex: 1.1, textAlign: 'right', fontWeight: '600' }]}>
                    S/ {precio.toFixed(2)}
                  </Text>
                  <Text
                    style={[
                      styles.td,
                      {
                        flex: 0.9,
                        textAlign: 'right',
                        fontWeight: '800',
                        color: stock === 0 ? '#DC2626' : stock <= 5 ? '#D97706' : '#1E293B',
                      },
                    ]}
                  >
                    {stock}
                  </Text>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.badge,
                        isActivo ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActivo ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActivo ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {/* TABLA: PROVEEDORES */}
      {tipo === 'proveedores' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Proveedor / RUC</Text>
            <Text style={[styles.th, { flex: 1.6 }]}>Contacto</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {proveedoresFiltrados.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron proveedores coincidentes.</Text>
          ) : (
            proveedoresFiltrados.map((item, index) => {
              const isActivo = item.state === 'A';
              return (
                <View
                  key={item.id}
                  style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
                >
                  <View style={{ flex: 2.2 }}>
                    <Text style={styles.nameText} numberOfLines={1}>
                      {item.commercialName}
                    </Text>
                    <Text style={styles.subText}>
                      RUC: {item.ruc || '-'}
                    </Text>
                  </View>
                  <View style={{ flex: 1.6 }}>
                    <Text style={styles.contactText} numberOfLines={1}>
                      📞 {item.phone || 'Sin tel.'}
                    </Text>
                    <Text style={styles.subText} numberOfLines={1}>
                      ✉️ {item.email || 'Sin correo'}
                    </Text>
                  </View>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.badge,
                        isActivo ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActivo ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActivo ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {/* TABLA: PERSONAS */}
      {tipo === 'personas' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Nombre / Doc.</Text>
            <Text style={[styles.th, { flex: 1.3, textAlign: 'center' }]}>Rol</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {personasFiltradas.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron personas coincidentes.</Text>
          ) : (
            personasFiltradas.map((item, index) => {
              const isActivo = item.state === 'A';
              const isAdm = (item.role || '').toUpperCase().startsWith('ADM');

              return (
                <View
                  key={item.id}
                  style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
                >
                  <View style={{ flex: 2.2 }}>
                    <Text style={styles.nameText} numberOfLines={1}>
                      {item.name} {item.lastName || ''}
                    </Text>
                    <Text style={styles.subText}>
                      {item.documentType || 'DNI'}: {item.documentNumber || '-'}
                    </Text>
                  </View>
                  <View style={{ flex: 1.3, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.roleBadge,
                        isAdm ? styles.roleBadgeAdm : styles.roleBadgeCli,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleBadgeText,
                          isAdm ? styles.roleBadgeTextAdm : styles.roleBadgeTextCli,
                        ]}
                      >
                        {isAdm ? 'ADM' : 'CLIENTE'}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.badge,
                        isActivo ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActivo ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActivo ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  chipActive: {
    backgroundColor: Theme.colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tableContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0F3D2E',
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  th: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  nameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  subText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  contactText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '500',
  },
  td: {
    fontSize: 12,
    color: '#334155',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeSuccess: {
    backgroundColor: '#DCFCE7',
  },
  badgeDanger: {
    backgroundColor: '#FEE2E2',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextSuccess: {
    color: '#166534',
  },
  badgeTextDanger: {
    color: '#991B1B',
  },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleBadgeAdm: {
    backgroundColor: '#E0E7FF',
  },
  roleBadgeCli: {
    backgroundColor: '#FEF3C7',
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  roleBadgeTextAdm: {
    color: '#3730A3',
  },
  roleBadgeTextCli: {
    color: '#92400E',
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    paddingVertical: 24,
    fontSize: 12,
  },
});

export default ReporteDetalladoList;

