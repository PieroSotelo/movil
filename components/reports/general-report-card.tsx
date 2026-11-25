import React, { useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

export interface KpiItem {
  value: string | number;
  label: string;
  color?: string;
  sublabel?: string;
}

export interface GeneralReportCardProps {
  systemName?: string;
  subtitle?: string;
  indicators?: KpiItem[];
  queryDate?: string;
}

export const GeneralReportCard: React.FC<GeneralReportCardProps> = ({
  systemName = 'Los Queens Agro',
  subtitle,
  indicators = [],
  queryDate,
}) => {
  const { isDesktop } = useBreakpoint();

  const formattedDate = useMemo(() => {
    if (queryDate) return queryDate;
    return new Date().toLocaleString('es-PE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }, [queryDate]);

  return (
    <View style={styles.container}>
      {isDesktop && Platform.OS === 'web' && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{systemName}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            <Text style={styles.date}>Fecha de consulta: {formattedDate}</Text>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        {indicators.map((item, index) => {
          const accentColor = item.color || Theme.colors.primary;
          const displayValue = item.value ?? '-';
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

export default GeneralReportCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.borderSlate,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceSlateMuted,
    paddingBottom: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textHeading,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: Colors.textSlateMuted,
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
    backgroundColor: Colors.surfaceSlate,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.borderSlateLight,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textHeading,
  },
  kpiLabel: {
    fontSize: 11,
    color: Colors.textSlate,
    marginTop: 2,
    fontWeight: '600',
  },
  kpiSublabel: {
    fontSize: 10,
    color: Colors.textSlateLight,
    marginTop: 2,
  },
});
