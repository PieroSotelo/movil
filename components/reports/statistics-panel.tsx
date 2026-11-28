import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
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

export interface StatDistributionGroup {
  name: string;
  items: StatDistributionItem[];
}

export interface StatisticsPanelProps {
  title?: string;
  distributions?: StatDistributionGroup[];
  highlights?: StatHighlightItem[];
}

export const StatisticsPanel: React.FC<StatisticsPanelProps> = ({
  title = 'Estadísticas e Indicadores',
  distributions = [],
  highlights = [],
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {highlights.length > 0 && (
        <View style={styles.highlightsGrid}>
          {highlights.map((item, idx) => (
            <View key={`${item.title}-${idx}`} style={styles.highlightCard}>
              <Text style={styles.highlightTitle}>{item.title}</Text>
              <Text style={styles.highlightValue} numberOfLines={1}>
                {item.value}
              </Text>
              {item.subtitle ? (
                <Text style={styles.highlightSubtitle}>{item.subtitle}</Text>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {distributions.map((dist, distIdx) => (
        <View key={`${dist.name}-${distIdx}`} style={styles.distributionBlock}>
          <Text style={styles.distributionTitle}>{dist.name}</Text>
          {dist.items.map((item, itemIdx) => {
            const pct = item.percentage ?? 0;
            const count = item.count ?? 0;
            const barColor = item.color || Theme.colors.primary;

            return (
              <View key={`${item.label}-${itemIdx}`} style={styles.distributionRow}>
                <View style={styles.distributionRowHeader}>
                  <Text style={styles.distributionLabel}>{item.label}</Text>
                  <Text style={styles.distributionValues}>
                    {count} ({pct}%)
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressBar,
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

export default StatisticsPanel;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.borderSlate,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textHeading,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: colors.brandGold,
    paddingLeft: 8,
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  highlightCard: {
    flexBasis: 140,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 120,
    backgroundColor: colors.surfaceSlate,
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.borderSlate,
  },
  highlightTitle: {
    fontSize: 10,
    color: colors.textSlateMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  highlightValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 3,
  },
  highlightSubtitle: {
    fontSize: 10,
    color: colors.textSlateLight,
    marginTop: 2,
  },
  distributionBlock: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceSlateMuted,
  },
  distributionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSlateDark,
    marginBottom: 8,
  },
  distributionRow: {
    marginBottom: 8,
  },
  distributionRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  distributionLabel: {
    fontSize: 11,
    color: colors.textSlate,
    fontWeight: '500',
  },
  distributionValues: {
    fontSize: 11,
    color: colors.textHeading,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.borderSlate,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  extraInfo: {
    fontSize: 9,
    color: colors.textSlateLight,
    marginTop: 2,
    textAlign: 'right',
  },
});
