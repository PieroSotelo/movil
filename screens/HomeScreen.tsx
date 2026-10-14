import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DataCard from '../components/data-card';
import EmptyState from '../components/empty-state';
import ErrorState from '../components/error-state';
import HeroBanner from '../components/hero-banner';
import LoadingState from '../components/loading-state';
import SectionHeader from '../components/section-header';
import StatCard from '../components/stat-card';
import ScreenContainer from '../components/screen-container';
import TopBar from '../components/top-bar';
import { useResource } from '../hooks/use-resource';
import { useBreakpoint } from '../hooks/use-breakpoint';
import { getPeople, getProducts, getSuppliers } from '../services';
import { displayValue, formatPrice } from '../utils/format';
import { Theme } from '../constants/theme';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const products = useResource(getProducts);
  const people = useResource(getPeople);
  const suppliers = useResource(getSuppliers);
  const { isDesktop } = useBreakpoint();

  const refresh = () => { products.reload(); people.reload(); suppliers.reload(); };
  return (
    <ScreenContainer>
      <TopBar title="Inicio" subtitle="Panel de Control Agrícola" />
      <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={Theme.colors.primary} />}>
        
        {!isDesktop && (
          <View style={styles.header}>
            <View><Text style={styles.greeting}>Hola, bienvenido</Text><Text style={styles.brand}>Los Queens Agro S.A.C.</Text></View>
            <View style={styles.avatar}><Ionicons name="leaf" size={22} color={Theme.colors.primaryDark} /></View>
          </View>
        )}

        <View style={isDesktop ? styles.heroDesktop : undefined}>
          <HeroBanner />
        </View>

        <View style={[styles.stats, isDesktop && styles.statsDesktop]}>
          <StatCard label="Productos" value={products.data?.length} icon="leaf-outline" onPress={() => navigation.navigate('Productos')} />
          <StatCard label="Proveedores" value={suppliers.data?.length} icon="storefront-outline" onPress={() => navigation.navigate('Proveedores')} />
          <StatCard label="Personas" value={people.data?.length} icon="people-outline" onPress={() => navigation.navigate('Personas')} />
        </View>

        <View style={[styles.sectionsContainer, isDesktop && styles.sectionsContainerDesktop]}>
          <View style={isDesktop ? styles.sectionDesktop : undefined}>
            <HomeSection title="Productos recientes" actionLabel="Ver todo" onAction={() => navigation.navigate('Productos')} loading={products.loading} error={products.error} empty={!products.data?.length} retry={products.reload}>
              {products.data?.slice(0, 3).map((product) => <DataCard key={product.id} title={product.name} subtitle={formatPrice(product.unitPrice)} state={product.state} fields={[{ label: 'Stock', value: `${displayValue(product.quantity)} ${displayValue(product.mediaUnit)}` }]} />)}
            </HomeSection>
          </View>
          
          <View style={isDesktop ? styles.sectionDesktop : undefined}>
            <HomeSection title="Proveedores recientes" actionLabel="Ver todo" onAction={() => navigation.navigate('Proveedores')} loading={suppliers.loading} error={suppliers.error} empty={!suppliers.data?.length} retry={suppliers.reload}>
              {suppliers.data?.slice(0, 3).map((supplier) => <DataCard key={supplier.id} title={supplier.commercialName} icon="storefront-outline" state={supplier.state} fields={[{ label: 'Teléfono', value: displayValue(supplier.phone) }]} />)}
            </HomeSection>
          </View>
        </View>

      </ScrollView>
    </ScreenContainer>
  );
}

function HomeSection({ title, actionLabel, onAction, loading, error, empty, retry, children }: { title: string; actionLabel: string; onAction: () => void; loading: boolean; error: Error | null; empty: boolean; retry: () => void; children: React.ReactNode }) {
  return <View><SectionHeader title={title} actionLabel={actionLabel} onAction={onAction} />{loading ? <LoadingState /> : null}{!loading && error ? <ErrorState message={error.message} onRetry={retry} /> : null}{!loading && !error && empty ? <EmptyState label="No hay registros disponibles." /> : null}{!loading && !error && !empty ? <View style={styles.list}>{children}</View> : null}</View>;
}

const styles = StyleSheet.create({
  content: { gap: 22, maxWidth: 480, padding: 20, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1200, padding: 32 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  greeting: { color: Theme.colors.muted, fontSize: 13 },
  brand: { color: Theme.colors.primaryDark, fontSize: 20, fontWeight: '800', marginTop: 3 },
  avatar: { alignItems: 'center', backgroundColor: '#DFF2E2', borderRadius: 25, height: 50, justifyContent: 'center', width: 50 },
  stats: { flexDirection: 'row', gap: 10 },
  statsDesktop: { gap: 16 },
  sectionsContainer: { gap: 22 },
  sectionsContainerDesktop: { flexDirection: 'row', gap: 32 },
  sectionDesktop: { flex: 1 },
  heroDesktop: { height: 160, overflow: 'hidden', borderRadius: 12 },
  list: { gap: 10 },
});
