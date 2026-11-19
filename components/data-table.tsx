import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export interface Column {
  key: string;
  title: string;
  /** Ancho de la columna en px. Por defecto 160. */
  width?: number;
  render?: (item: any) => React.ReactNode | string | number;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  renderActions?: (item: any) => React.ReactNode;
  keyExtractor?: (item: any) => string;
}

/**
 * DataTable — Tabla elegante para pantallas de escritorio (>=1024 px).
 * Soporta scroll horizontal cuando el contenido supera el ancho disponible.
 * Exige claves estables derivadas de los datos de cada registro para evitar re-renders innecesarios.
 */
export default function DataTable({ columns, data, renderActions, keyExtractor }: DataTableProps) {
  const tableColumns = renderActions
    ? [...columns, { key: 'actions', title: 'Acciones', width: 110, render: renderActions }]
    : columns;

  const getRowKey = (row: any): string => {
    if (keyExtractor) return keyExtractor(row);
    if (row.id != null) return String(row.id);
    if (row.ruc != null) return String(row.ruc);
    if (row.documentNumber != null) return String(row.documentNumber);
    if (row.code != null) return String(row.code);
    if (row.email != null) return String(row.email);
    if (row.commercialName != null) return String(row.commercialName);
    if (row.name != null) return String(row.name);
    return JSON.stringify(row);
  };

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
              key={getRowKey(row)}
              style={[
                styles.row,
                rowIndex % 2 === 1 && styles.rowAlt,
                rowIndex === data.length - 1 && styles.lastRow,
              ]}
            >
              {tableColumns.map((col, colIndex) => {
                const content = col.render ? col.render(row) : row[col.key];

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
                        {content != null ? String(content) : '-'}
                      </Text>
                    ) : (
                      content ?? <Text style={styles.cellText}>-</Text>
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
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5EBE6',
    overflow: 'hidden',
  },

  // Encabezado
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#E6F0E9',
    borderBottomWidth: 1,
    borderBottomColor: '#D0DDD2',
  },
  headerCell: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  headerText: {
    color: '#0F3D2E',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Cuerpo
  body: {
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F1',
    backgroundColor: '#FFFFFF',
  },
  rowAlt: {
    backgroundColor: '#FAFCFA',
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
    color: '#334D43',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
});
