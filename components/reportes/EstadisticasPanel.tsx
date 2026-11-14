import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';

export interface StatDistributionItem {
  label: string;
  count: number;
  percentage: number;
  extraInfo?: string;
  color?: string;
}

export interface StatHighlightItem {
  title: string;
  value: string;
  subtitle?: string;
  iconName?: string;
}

interface Props {
  titulo: string;
  distribuciones?: {
    nombre: string;
    items: StatDistributionItem[];
  }[];
  destacados?: StatHighlightItem[];
}

export const EstadisticasPanel: React.FC<Props> = ({
  titulo,
  distribuciones = [],
  destacados = [],
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{titulo}</Text>

      {/* Tarjetas de Indicadores Destacados */}
      {destacados.length > 0 && (
        <View style={styles.destacadosGrid}>
          {destacados.map((item, idx) => (
            <View key={`${item.title}-${idx}`} style={styles.destacadoCard}>
              <Text style={styles.destacadoTitulo}>{item.title}</Text>
              <Text style={styles.destacadoValor} numberOfLines={1}>
                {item.value}
              </Text>
              {item.subtitle ? (
                <Text style={styles.destacadoSub}>{item.subtitle}</Text>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {/* Distribuciones con Barras de Progreso */}
      {distribuciones.map((dist, dIdx) => (
        <View key={`${dist.nombre}-${dIdx}`} style={styles.distribucionGroup}>
          <Text style={styles.distribucionTitle}>{dist.nombre}</Text>
          <View style={styles.distribucionList}>
            {dist.items.map((item, iIdx) => {
              const barColor = item.color || Theme.colors.primary;
              return (
                <View key={`${item.label}-${iIdx}`} style={styles.distItem}>
                  <View style={styles.distItemHeader}>
                    <Text style={styles.distItemLabel}>{item.label}</Text>
                    <Text style={styles.distItemCount}>
                      {item.count} ({item.percentage}%)
                      {item.extraInfo ? ` • ${item.extraInfo}` : ''}
                    </Text>
                  </View>
                  <View style={styles.barBackground}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.min(Math.max(item.percentage, 2), 100)}%`,
                          backgroundColor: barColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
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
    marginBottom: 12,
  },
  destacadosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  destacadoCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
  },
  destacadoTitulo: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  destacadoValor: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F3D2E',
    marginTop: 4,
  },
  destacadoSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  distribucionGroup: {
    marginTop: 8,
  },
  distribucionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  distribucionList: {
    gap: 10,
  },
  distItem: {
    gap: 4,
  },
  distItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distItemLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  distItemCount: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  barBackground: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
});

