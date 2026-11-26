import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import EmptyState from '@/components/empty-state';
import ErrorState from '@/components/error-state';
import LoadingState from '@/components/loading-state';
import SectionHeader from '@/components/section-header';

interface HomeSectionProps {
  title: string;
  actionLabel: string;
  onAction: () => void;
  loading: boolean;
  error: Error | null;
  empty: boolean;
  retry: () => void;
  children: ReactNode;
}

export default function HomeSection({
  title,
  actionLabel,
  onAction,
  loading,
  error,
  empty,
  retry,
  children,
}: HomeSectionProps) {
  return (
    <View>
      <SectionHeader title={title} actionLabel={actionLabel} onAction={onAction} />
      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error.message} onRetry={retry} /> : null}
      {!loading && !error && empty ? <EmptyState label="No hay registros disponibles." /> : null}
      {!loading && !error && !empty ? <View style={styles.list}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
});
