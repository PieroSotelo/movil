import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';

export interface Column<T extends object> {
  key: string;
  title: string;
  /** Ancho de la columna en px. Por defecto 160. */
  width?: number;
  render?: (item: T) => React.ReactNode;
}

interface DataTableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  renderActions?: (item: T) => React.ReactNode;
  keyExtractor?: (item: T) => string;
}

/**
 * DataTable — Tabla elegante para pantallas de escritorio (>=1024 px).
 * Soporta scroll horizontal cuando el contenido supera el ancho disponible.
 * Exige claves estables derivadas de los datos de cada registro para evitar re-renders innecesarios.
 */
function getValue(item: object, key: string): unknown {
  return Object.getOwnPropertyDescriptor(item, key)?.value;
}

function getRowKey<T extends object>(row: T, keyExtractor?: (item: T) => string): string {
  if (keyExtractor) return keyExtractor(row);

  for (const field of [
    'id',
    'ruc',
    'documentNumber',
    'code',
    'email',
    'commercialName',
    'name',
  ]) {
    const value = getValue(row, field);
    if (value !== null && value !== undefined) return String(value);
  }
  return JSON.stringify(row) ?? 'row';
}

export default function DataTable<T extends object>({
  columns,
  data,
  renderActions,
  keyExtractor,
}: DataTableProps<T>) {
  const tableColumns: Column<T>[] = renderActions
    ? [...columns, { key: 'actions', title: 'Acciones', width: 110, render: renderActions }]
    : columns;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.tableContainer}>

        {/* ── Encabezado ── */}
        <View style={styles.headerRow}>
          {tableColumns.map((col, idx) => (
            <View
              key={col.key}
              style={[
                styles.headerCell,
                { width: col.width ?? 160 },
                idx === 0 && styles.firstCell,
              ]}
            >
              <Text style={styles.headerText}>{col.title}</Text>
            </View>
          ))}
        </View>

        {/* ── Filas ── */}
        <View style={styles.body}>
          {data.map((row, rowIndex) => (
            <View
              key={getRowKey(row, keyExtractor)}
              style={[
                styles.row,
                rowIndex % 2 === 1 && styles.rowAlt,
                rowIndex === data.length - 1 && styles.lastRow,
              ]}
            >
              {tableColumns.map((col, colIndex) => {
                const content = col.render ? col.render(row) : getValue(row, col.key);

                return (
                  <View
                    key={col.key}
                    style={[
                      styles.cell,
                      { width: col.width ?? 160 },
                      colIndex === 0 && styles.firstCell,
                    ]}
                  >
                    {typeof content === 'string' || typeof content === 'number' ? (
                      <Text style={styles.cellText} numberOfLines={2}>
                        {String(content)}
                      </Text>
                    ) : React.isValidElement(content) ? content : (
                      <Text style={styles.cellText}>{content == null ? '-' : String(content)}</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tableContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGreen,
    overflow: 'hidden',
  },

  // Encabezado
  headerRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceGreenTint,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGreenSoft,
  },
  headerCell: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  headerText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Cuerpo
  body: {
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGreenLight,
    backgroundColor: colors.surface,
  },
  rowAlt: {
    backgroundColor: colors.surfaceInput,
  },
  lastRow: {
    borderBottomWidth: 0,
  },

  // Celda
  cell: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  firstCell: {
    paddingLeft: 20,
  },
  cellText: {
    color: colors.textGreenDark,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
});
