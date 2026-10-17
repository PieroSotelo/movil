import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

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
}

/**
 * DataTable — Tabla elegante para pantallas de escritorio (>=1024 px).
 * Soporta scroll horizontal cuando el contenido supera el ancho disponible.
 */
export default function DataTable({ columns, data, renderActions }: DataTableProps) {
  const tableColumns = renderActions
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
              key={row.id ?? rowIndex}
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
