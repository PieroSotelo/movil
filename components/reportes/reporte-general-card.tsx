import React, { useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

export interface KpiItem {
  value?: string | number;
  label: string;
  color?: string;
  sublabel?: string;
  valor?: string | number;
}

export interface ReportGeneralCardProps {
  systemName?: string;
  subtitle?: string;
  indicators?: KpiItem[];
  queryDate?: string;
  // Aliases en español para retrocompatibilidad
  nombreSistema?: string;
  subtitulo?: string;
  indicadores?: KpiItem[];
  fechaConsulta?: string;
}

export const ReporteGeneralCard: React.FC<ReportGeneralCardProps> = ({
  systemName,
  subtitle,
  indicators,
  queryDate,
  nombreSistema,
  subtitulo,
  indicadores,
  fechaConsulta,
}) => {
  const finalSystemName = systemName ?? nombreSistema ?? 'Los Queens Agro';
  const finalSubtitle = subtitle ?? subtitulo;
  const finalIndicators = indicators ?? indicadores ?? [];
  const finalQueryDate = queryDate ?? fechaConsulta;

  const { isDesktop } = useBreakpoint();

  const formattedDate = useMemo(() => {
    if (finalQueryDate) return finalQueryDate;
    return new Date().toLocaleString('es-PE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }, [finalQueryDate]);

  return (
    <View style={styles.container}>
      {isDesktop && Platform.OS === 'web' && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{finalSystemName}</Text>
            {finalSubtitle ? <Text style={styles.subtitle}>{finalSubtitle}</Text> : null}
            <Text style={styles.date}>Fecha de consulta: {formattedDate}</Text>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        {finalIndicators.map((item, index) => {
          const accentColor = item.color || Theme.colors.primary;
          const displayValue = item.value ?? item.valor ?? '-';
          return (
            <View
              key={`${item.label}-${index}`}
              style={[styles.kpiBox, { borderLeftColor: accentColor }]}
            >
              <Text style={styles.kpiValue} numberOfLines={1}>
                {displayValue}
              </Text>
              <Text style={styles.kpiLabel}>{item.label}</Text>
              {item.sublabel ? (
                <Text style={styles.kpiSublabel}>{item.sublabel}</Text>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default ReporteGeneralCard;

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
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiBox: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  kpiLabel: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
    fontWeight: '600',
  },
  kpiSublabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
});
