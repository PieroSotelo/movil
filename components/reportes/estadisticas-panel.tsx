import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';

export interface StatDistributionItem {
  label: string;
  count: number;
  percentage: number;
  extraInfo?: string;
  color?: string;
  cantidad?: number;
  porcentaje?: number;
}

export interface StatHighlightItem {
  title: string;
  value: string;
  subtitle?: string;
  iconName?: string;
}

export interface StatisticsPanelProps {
  title?: string;
  distributions?: {
    name?: string;
    items: StatDistributionItem[];
    nombre?: string;
  }[];
  highlights?: StatHighlightItem[];
  // Aliases en español para retrocompatibilidad
  titulo?: string;
  distribuciones?: {
    name?: string;
    items: StatDistributionItem[];
    nombre?: string;
  }[];
  destacados?: StatHighlightItem[];
}

export const EstadisticasPanel: React.FC<StatisticsPanelProps> = ({
  title,
  distributions,
  highlights,
  titulo,
  distribuciones,
  destacados,
}) => {
  const finalTitle = title ?? titulo ?? 'Estadísticas e Indicadores';
  const finalDistributions = distributions ?? distribuciones ?? [];
  const finalHighlights = highlights ?? destacados ?? [];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{finalTitle}</Text>

      {/* Tarjetas de Indicadores Destacados */}
      {finalHighlights.length > 0 && (
        <View style={styles.destacadosGrid}>
          {finalHighlights.map((item, idx) => (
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

      {/* Distribuciones Porcentuales */}
      {finalDistributions.map((dist, distIdx) => (
        <View key={`${dist.name || dist.nombre}-${distIdx}`} style={styles.distribucionBloque}>
          <Text style={styles.distribucionTitulo}>{dist.name || dist.nombre}</Text>
          {dist.items.map((item, itemIdx) => {
            const pct = item.percentage ?? item.porcentaje ?? 0;
            const cnt = item.count ?? item.cantidad ?? 0;
            const barColor = item.color || Theme.colors.primary;

            return (
              <View key={`${item.label}-${itemIdx}`} style={styles.distribucionFila}>
                <View style={styles.distribucionFilaHeader}>
                  <Text style={styles.distribucionLabel}>{item.label}</Text>
                  <Text style={styles.distribucionValores}>
                    {cnt} ({pct}%)
                  </Text>
                </View>
                <View style={styles.barraFondo}>
                  <View
                    style={[
                      styles.barraProgreso,
                      {
                        width: `${Math.min(100, Math.max(0, pct))}%`,
                        backgroundColor: barColor,
                      },
                    ]}
                  />
                </View>
                {item.extraInfo ? (
                  <Text style={styles.extraInfo}>{item.extraInfo}</Text>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
};

export default EstadisticasPanel;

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
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#C9A227',
    paddingLeft: 8,
  },
  destacadosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  destacadoCard: {
    flex: 1,
    minWidth: 130,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  destacadoTitulo: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  destacadoValor: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F3D2E',
    marginTop: 3,
  },
  destacadoSub: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  distribucionBloque: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  distribucionTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  distribucionFila: {
    marginBottom: 8,
  },
  distribucionFilaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  distribucionLabel: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '500',
  },
  distribucionValores: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '700',
  },
  barraFondo: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barraProgreso: {
    height: '100%',
    borderRadius: 3,
  },
  extraInfo: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
    textAlign: 'right',
  },
});
