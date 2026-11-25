import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import DataCard from '@/components/data-card';
import EmptyState from '@/components/empty-state';
import ErrorState from '@/components/error-state';
import HeroBanner from '@/components/hero-banner';
import LoadingState from '@/components/loading-state';
import SectionHeader from '@/components/section-header';
import StatCard from '@/components/stat-card';
import { ScreenContainer } from '@/components/common';
import TopBar from '@/components/top-bar';
import { Colors } from '@/constants/colors';
import { APP_ROUTES } from '@/constants/config';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useResource } from '@/hooks/use-resource';
import { getPeople } from '@/services/people.service';
import { getProducts } from '@/services/products.service';
import { getSuppliers } from '@/services/suppliers.service';
import { displayValue, formatPrice } from '@/utils/format';

export default function HomeScreen() {
  const products = useResource(getProducts);
  const people = useResource(getPeople);
  const suppliers = useResource(getSuppliers);
  const { isDesktop } = useBreakpoint();

  const refresh = () => {
    products.reload();
    people.reload();
    suppliers.reload();
  };

  return (
    <ScreenContainer>
      <TopBar title="Inicio" subtitle="Panel de Control Agrícola" />
      <ScrollView
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={Theme.colors.primary} />}
      >
        <View style={isDesktop ? styles.heroDesktop : undefined}>
          <HeroBanner />
        </View>

        <View style={[styles.stats, isDesktop && styles.statsDesktop]}>
          <StatCard label="Productos" value={products.data?.length} icon="leaf-outline" onPress={() => router.push(APP_ROUTES.products)} />
          <StatCard label="Proveedores" value={suppliers.data?.length} icon="storefront-outline" onPress={() => router.push(APP_ROUTES.suppliers)} />
          <StatCard label="Personas" value={people.data?.length} icon="people-outline" onPress={() => router.push(APP_ROUTES.people)} />
          <StatCard label="Reportes" value={(products.data?.length ?? 0) + (suppliers.data?.length ?? 0) + (people.data?.length ?? 0)} icon="document-text-outline" onPress={() => router.push(APP_ROUTES.reports)} />
        </View>

        <Pressable
          style={styles.reportBanner}
          onPress={() => router.push(APP_ROUTES.reports)}
          accessibilityRole="button"
          accessibilityLabel="Ir al módulo de reportes ejecutivos"
        >
          <View style={styles.reportBannerIcon}>
            <Ionicons name="document-text" size={24} color={Colors.textOnDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.reportBannerTitle}>Módulo de Reportes Ejecutivos</Text>
            <Text style={styles.reportBannerSubtitle}>
              Exporta reportes en PDF, Excel (.xlsx) y CSV con indicadores y estadísticas en tiempo real.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
        </Pressable>

        <View style={[styles.sectionsContainer, isDesktop && styles.sectionsContainerDesktop]}>
          <View style={isDesktop ? styles.sectionDesktop : undefined}>
            <HomeSection
              title="Productos recientes"
              actionLabel="Ver todo"
              onAction={() => router.push(APP_ROUTES.products)}
              loading={products.loading}
              error={products.error}
              empty={!products.data?.length}
              retry={products.reload}
            >
              {products.data?.slice(0, 3).map((product) => (
                <DataCard
                  key={product.id}
                  title={product.name}
                  subtitle={formatPrice(product.unitPrice)}
                  state={product.state}
                  fields={[{ label: 'Stock', value: `${displayValue(product.quantity)} ${displayValue(product.mediaUnit)}` }]}
                />
              ))}
            </HomeSection>
          </View>

          <View style={isDesktop ? styles.sectionDesktop : undefined}>
            <HomeSection
              title="Proveedores recientes"
              actionLabel="Ver todo"
              onAction={() => router.push(APP_ROUTES.suppliers)}
              loading={suppliers.loading}
              error={suppliers.error}
              empty={!suppliers.data?.length}
              retry={suppliers.reload}
            >
              {suppliers.data?.slice(0, 3).map((supplier) => (
                <DataCard
                  key={supplier.id}
                  title={supplier.commercialName}
                  icon="storefront-outline"
                  state={supplier.state}
                  fields={[{ label: 'Teléfono', value: displayValue(supplier.phone) }]}
                />
              ))}
            </HomeSection>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function HomeSection({
  title,
  actionLabel,
  onAction,
  loading,
  error,
  empty,
  retry,
  children,
}: {
  title: string;
  actionLabel: string;
  onAction: () => void;
  loading: boolean;
  error: Error | null;
  empty: boolean;
  retry: () => void;
  children: React.ReactNode;
}) {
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
  content: { gap: 22, maxWidth: 480, padding: 20, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1200, padding: 32 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  greeting: { color: Theme.colors.muted, fontSize: 13 },
  brand: { color: Theme.colors.primaryDark, fontSize: 20, fontWeight: '800', marginTop: 3 },
  avatar: { alignItems: 'center', backgroundColor: Colors.brandMint, borderRadius: 25, height: 50, justifyContent: 'center', width: 50 },
  stats: { flexDirection: 'row', gap: 10 },
  statsDesktop: { gap: 16 },
  sectionsContainer: { gap: 22 },
  sectionsContainerDesktop: { flexDirection: 'row', gap: 32 },
  sectionDesktop: { flex: 1 },
  heroDesktop: { height: 160, overflow: 'hidden', borderRadius: 12 },
  list: { gap: 10 },
  reportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successSoft,
    borderWidth: 1.5,
    borderColor: Colors.successBorder,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  reportBannerIcon: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportBannerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  reportBannerSubtitle: {
    fontSize: 11,
    color: Colors.successMuted,
    marginTop: 2,
    lineHeight: 15,
  },
});
