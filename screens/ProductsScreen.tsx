import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, Text } from 'react-native';
import DataCard from '../components/data-card';
import EmptyState from '../components/empty-state';
import ErrorState from '../components/error-state';
import FilterChips from '../components/filter-chips';
import LoadingState from '../components/loading-state';
import SearchBar from '../components/search-bar';
import SectionHeader from '../components/section-header';
import ScreenContainer from '../components/screen-container';
import TopBar from '../components/top-bar';
import DataTable, { Column } from '../components/data-table';
import StatusBadge from '../components/status-badge';
import { Theme } from '../constants/theme';
import { useResource } from '../hooks/use-resource';
import { useBreakpoint } from '../hooks/use-breakpoint';
import { getProducts } from '../services';
import { displayValue, formatDate, formatPrice } from '../utils/format';

export default function ProductsScreen() {
  const resource = useResource(getProducts);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');
  const { isDesktop } = useBreakpoint();

  const items = useMemo(() => resource.data?.filter((item) => {
    const text = `${item.name} ${item.description ?? ''}`.toLowerCase();
    const match = text.includes(query.toLowerCase());
    const active = item.state === 'A';
    return match && (filter === 'Todos' || (filter === 'Activos' ? active : !active));
  }), [resource.data, query, filter]);

  const desktopColumns: Column[] = [
    { key: 'name',           title: 'Nombre',      width: 200, render: (item) => <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F3D2E' }}>{item.name}</Text> },
    { key: 'description',   title: 'Descripción', width: 240, render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }} numberOfLines={2}>{item.description}</Text> },
    { key: 'unitPrice',     title: 'Precio',      width: 110, render: (item) => formatPrice(item.unitPrice) },
    { key: 'stock',         title: 'Stock',       width: 120, render: (item) => `${displayValue(item.quantity)} ${displayValue(item.mediaUnit)}` },
    { key: 'expirationDate',title: 'Vencimiento', width: 130, render: (item) => formatDate(item.expirationDate) },
    { key: 'state',         title: 'Estado',      width: 110, render: (item) => <StatusBadge state={item.state} /> },
  ];

  return (
    <ScreenContainer>
      <TopBar 
        title="Productos" 
        subtitle="Catálogo agrícola disponible" 
        rightElement={
          <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <View style={{ width: 300 }}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar..." />
            </View>
            <FilterChips value={filter} onChange={setFilter} />
          </View>
        } 
      />
      <ScrollView 
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} 
        refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}
      >
        {!isDesktop && <SectionHeader title="Productos" subtitle="Catálogo agrícola disponible" />}
        {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o descripción" />}
        {!isDesktop && <FilterChips value={filter} onChange={setFilter} />}
        
        {resource.loading ? <LoadingState label="Cargando productos..." /> : null}
        {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
        {!resource.loading && !resource.error && !items?.length ? <EmptyState label="No hay productos que coincidan." /> : null}
        
        {!resource.loading && !resource.error && items?.length ? (
          isDesktop ? (
            <DataTable columns={desktopColumns} data={items} />
          ) : (
            <View style={styles.list}>
              {items.map((product) => (
                <DataCard 
                  key={product.id} 
                  title={product.name} 
                  subtitle={product.description ?? undefined} 
                  state={product.state} 
                  fields={[
                    { label: 'Precio', value: formatPrice(product.unitPrice) }, 
                    { label: 'Stock', value: `${displayValue(product.quantity)} ${displayValue(product.mediaUnit)}` }, 
                    { label: 'Vencimiento', value: formatDate(product.expirationDate) }
                  ]} 
                />
              ))}
            </View>
          )
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ 
  content: { alignSelf: 'center', gap: 15, maxWidth: 480, padding: 20, width: '100%' }, 
  contentDesktop: { maxWidth: 1200, padding: 32 },
  list: { gap: 12 } 
});
