import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors } from '@/constants/colors';
import { LOW_STOCK_THRESHOLD } from '@/constants/config';
import { Theme } from '@/constants/theme';
import type { Category, Person, Product, Supplier } from '@/types';

export type DetailedReportEntityType = 'products' | 'suppliers' | 'people';

export interface DetailedReportListProps {
  type: DetailedReportEntityType;
  products?: Product[];
  suppliers?: Supplier[];
  people?: Person[];
  categories?: Category[];
}

export const DetailedReportList: React.FC<DetailedReportListProps> = ({
  type = 'products',
  products = [],
  suppliers = [],
  people = [],
  categories = [],
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChip, setFilterChip] = useState('Todos');

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => {
      if (c.id && c.name) map.set(c.id, c.name);
    });
    return map;
  }, [categories]);

  const chips = useMemo(() => {
    if (type === 'products') {
      return ['Todos', 'Activos', 'Inactivos', 'Stock Bajo', 'Agotados'];
    }
    if (type === 'suppliers') {
      return ['Todos', 'Activos', 'Inactivos', 'Con Teléfono', 'Con Correo'];
    }
    return ['Todos', 'Clientes', 'Administradores', 'Activos', 'Inactivos'];
  }, [type]);

  const filteredProducts = useMemo(() => {
    if (type !== 'products') return [];
    const q = searchQuery.toLowerCase();
    return products.filter((item) => {
      const matchesText =
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.id || '').toLowerCase().includes(q);

      const stock = Number(item.quantity) || 0;
      let matchesChip = true;
      if (filterChip === 'Activos') matchesChip = item.state === 'A';
      else if (filterChip === 'Inactivos') matchesChip = item.state !== 'A';
      else if (filterChip === 'Stock Bajo') matchesChip = stock > 0 && stock <= LOW_STOCK_THRESHOLD;
      else if (filterChip === 'Agotados') matchesChip = stock === 0;

      return matchesText && matchesChip;
    });
  }, [type, products, searchQuery, filterChip]);

  const filteredSuppliers = useMemo(() => {
    if (type !== 'suppliers') return [];
    const q = searchQuery.toLowerCase();
    return suppliers.filter((item) => {
      const matchesText =
        (item.commercialName || '').toLowerCase().includes(q) ||
        (item.ruc || '').includes(q) ||
        (item.address || '').toLowerCase().includes(q);

      let matchesChip = true;
      if (filterChip === 'Activos') matchesChip = item.state === 'A';
      else if (filterChip === 'Inactivos') matchesChip = item.state !== 'A';
      else if (filterChip === 'Con Teléfono') matchesChip = !!item.phone && item.phone.trim().length > 0;
      else if (filterChip === 'Con Correo') matchesChip = !!item.email && item.email.trim().length > 0;

      return matchesText && matchesChip;
    });
  }, [type, suppliers, searchQuery, filterChip]);

  const filteredPeople = useMemo(() => {
    if (type !== 'people') return [];
    const q = searchQuery.toLowerCase();
    return people.filter((item) => {
      const matchesText =
        (item.name || '').toLowerCase().includes(q) ||
        (item.lastName || '').toLowerCase().includes(q) ||
        (item.documentNumber || '').includes(q) ||
        (item.email || '').toLowerCase().includes(q);

      let matchesChip = true;
      const role = (item.role || '').toUpperCase();
      if (filterChip === 'Clientes') matchesChip = role === 'CLI' || !role.startsWith('ADM');
      else if (filterChip === 'Administradores') matchesChip = role.startsWith('ADM');
      else if (filterChip === 'Activos') matchesChip = item.state === 'A';
      else if (filterChip === 'Inactivos') matchesChip = item.state !== 'A';

      return matchesText && matchesChip;
    });
  }, [type, people, searchQuery, filterChip]);

  const totalFiltered =
    type === 'products'
      ? filteredProducts.length
      : type === 'suppliers'
      ? filteredSuppliers.length
      : filteredPeople.length;

  const searchPlaceholder =
    type === 'products'
      ? 'Buscar por producto o código...'
      : type === 'suppliers'
      ? 'Buscar por proveedor o RUC...'
      : 'Buscar por nombre o documento...';

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Reporte Detallado ({totalFiltered} {totalFiltered === 1 ? 'registro' : 'registros'})
      </Text>

      <TextInput
        style={styles.input}
        placeholder={searchPlaceholder}
        placeholderTextColor={colors.textSlateLight}
        value={searchQuery}
        onChangeText={setSearchQuery}
        accessibilityLabel={searchPlaceholder}
        accessibilityRole="search"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {chips.map((chip) => {
          const isActive = filterChip === chip;
          return (
            <TouchableOpacity
              key={chip}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setFilterChip(chip)}
              accessibilityRole="button"
              accessibilityLabel={`Filtrar por ${chip}`}
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {type === 'products' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Producto</Text>
            <Text style={[styles.th, { flex: 1.1, textAlign: 'right' }]}>Precio</Text>
            <Text style={[styles.th, { flex: 0.9, textAlign: 'right' }]}>Stock</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {filteredProducts.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron productos coincidentes.</Text>
          ) : (
            filteredProducts.map((item, index) => {
              const categoryName =
                (item.categoryId && categoryMap.get(item.categoryId)) || item.categoryId || 'General';
              const stock = Number(item.quantity) || 0;
              const unitPrice = Number(item.unitPrice) || 0;
              const isActive = item.state === 'A';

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
                      {categoryName} • {item.mediaUnit || '-'}
                    </Text>
                  </View>
                  <Text style={[styles.td, { flex: 1.1, textAlign: 'right', fontWeight: '600' }]}>
                    S/ {unitPrice.toFixed(2)}
                  </Text>
                  <Text
                    style={[
                      styles.td,
                      {
                        flex: 0.9,
                        textAlign: 'right',
                        fontWeight: '800',
                        color:
                          stock === 0
                            ? colors.dangerBright
                            : stock <= LOW_STOCK_THRESHOLD
                            ? colors.warningAccent
                            : colors.textBody,
                      },
                    ]}
                  >
                    {stock}
                  </Text>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.badge,
                        isActive ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActive ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActive ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {type === 'suppliers' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Proveedor / RUC</Text>
            <Text style={[styles.th, { flex: 1.6 }]}>Contacto</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {filteredSuppliers.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron proveedores coincidentes.</Text>
          ) : (
            filteredSuppliers.map((item, index) => {
              const isActive = item.state === 'A';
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
                        isActive ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActive ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActive ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {type === 'people' && (
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2.2 }]}>Nombre / Doc.</Text>
            <Text style={[styles.th, { flex: 1.3, textAlign: 'center' }]}>Rol</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Estado</Text>
          </View>
          {filteredPeople.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron personas coincidentes.</Text>
          ) : (
            filteredPeople.map((item, index) => {
              const isActive = item.state === 'A';
              const isAdmin = (item.role || '').toUpperCase().startsWith('ADM');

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
                        isAdmin ? styles.roleBadgeAdm : styles.roleBadgeCli,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleBadgeText,
                          isAdmin ? styles.roleBadgeTextAdm : styles.roleBadgeTextCli,
                        ]}
                      >
                        {isAdmin ? 'ADM' : 'CLIENTE'}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={[
                        styles.badge,
                        isActive ? styles.badgeSuccess : styles.badgeDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isActive ? styles.badgeTextSuccess : styles.badgeTextDanger,
                        ]}
                      >
                        {isActive ? 'Activo' : 'Inactivo'}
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
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.borderSlate,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textHeading,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderSlateStrong,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: colors.textBody,
    backgroundColor: colors.surfaceSlate,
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
    backgroundColor: colors.surfaceSlateMuted,
  },
  chipActive: {
    backgroundColor: Theme.colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: colors.textSlate,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.textOnDark,
    fontWeight: '700',
  },
  tableContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSlate,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  th: {
    color: colors.textOnDark,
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
    borderBottomColor: colors.surfaceSlateMuted,
    backgroundColor: colors.surface,
  },
  tableRowAlt: {
    backgroundColor: colors.surfaceSlate,
  },
  nameText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textHeading,
  },
  subText: {
    fontSize: 11,
    color: colors.textSlateMuted,
    marginTop: 2,
  },
  contactText: {
    fontSize: 11,
    color: colors.textSlateDark,
    fontWeight: '500',
  },
  td: {
    fontSize: 12,
    color: colors.textSlateDark,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeSuccess: {
    backgroundColor: colors.successBadgeBg,
  },
  badgeDanger: {
    backgroundColor: colors.dangerBadgeBg,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextSuccess: {
    color: colors.successBadgeText,
  },
  badgeTextDanger: {
    color: colors.dangerBadgeText,
  },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleBadgeAdm: {
    backgroundColor: colors.roleAdmBg,
  },
  roleBadgeCli: {
    backgroundColor: colors.warningBadgeBg,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  roleBadgeTextAdm: {
    color: colors.roleAdmText,
  },
  roleBadgeTextCli: {
    color: colors.warningText,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textSlateMuted,
    paddingVertical: 24,
    fontSize: 12,
  },
});

export default DetailedReportList;
