import React, { useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

export interface KpiItem {
  valor: string | number;
  label: string;
  color?: string;
  sublabel?: string;
}

interface Props {
  nombreSistema: string;
  subtitulo?: string;
  indicadores: KpiItem[];
  fechaConsulta?: string;
}

export const ReporteGeneralCard: React.FC<Props> = ({
  nombreSistema,
  subtitulo,
  indicadores,
  fechaConsulta,
}) => {
  const { isDesktop } = useBreakpoint();

  const fecha = useMemo(() => {
    if (fechaConsulta) return fechaConsulta;
    return new Date().toLocaleString('es-PE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }, [fechaConsulta]);

  return (
    <View style={styles.container}>
      {isDesktop && Platform.OS === 'web' && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.titulo}>{nombreSistema}</Text>
            {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
            <Text style={styles.fecha}>Fecha de consulta: {fecha}</Text>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        {indicadores.map((item, index) => {
          const accentColor = item.color || Theme.colors.primary;
          return (
            <View
              key={`${item.label}-${index}`}
              style={[styles.kpiBox, { borderLeftColor: accentColor }]}
            >
              <Text style={styles.kpiValor} numberOfLines={1}>
                {item.valor}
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
  titulo: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitulo: {
    fontSize: 12,
    color: Theme.colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  fecha: {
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
  kpiValor: {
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
