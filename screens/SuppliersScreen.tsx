import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, Text } from 'react-native';
import DataCard from '../components/data-card';
import EmptyState from '../components/empty-state';
import ErrorState from '../components/error-state';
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
import { getSuppliers } from '../services';
import { displayValue } from '../utils/format';

export default function SuppliersScreen() {
  const resource = useResource(getSuppliers);
  const [query, setQuery] = useState('');
  const { isDesktop } = useBreakpoint();

  const items = useMemo(() => resource.data?.filter((item) => 
    `${item.commercialName} ${item.ruc}`.toLowerCase().includes(query.toLowerCase())
  ), [resource.data, query]);

  const desktopColumns: Column[] = [
    { key: 'commercialName', title: 'Nombre Comercial', width: 220, render: (item) => <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F3D2E' }}>{item.commercialName}</Text> },
    { key: 'ruc',           title: 'RUC',              width: 140, render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.ruc}</Text> },
    { key: 'phone',         title: 'Teléfono',         width: 140, render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.phone}</Text> },
    { key: 'email',         title: 'Correo',           width: 220, render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }} numberOfLines={1}>{item.email}</Text> },
    { key: 'address',       title: 'Dirección',        width: 220, render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }} numberOfLines={2}>{item.address}</Text> },
    { key: 'state',         title: 'Estado',           width: 110, render: (item) => <StatusBadge state={item.state} /> },
  ];

  return (
    <ScreenContainer>
      <TopBar 
        title="Proveedores" 
        subtitle="Contactos comerciales registrados" 
        rightElement={
          <View style={{ width: 300 }}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o RUC" />
          </View>
        } 
      />
      <ScrollView 
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} 
        refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}
      >
        {!isDesktop && <SectionHeader title="Proveedores" subtitle="Contactos comerciales registrados" />}
        {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o RUC" />}
        
        {resource.loading ? <LoadingState label="Cargando proveedores..." /> : null}
        {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
        {!resource.loading && !resource.error && !items?.length ? <EmptyState label="No hay proveedores que coincidan." /> : null}
        
        {!resource.loading && !resource.error && items?.length ? (
          isDesktop ? (
            <DataTable columns={desktopColumns} data={items} />
          ) : (
            <View style={styles.list}>
              {items.map((supplier) => (
                <DataCard 
                  key={supplier.id} 
                  title={supplier.commercialName} 
                  icon="storefront-outline" 
                  state={supplier.state} 
                  fields={[
                    { label: 'RUC', value: displayValue(supplier.ruc) }, 
                    { label: 'Teléfono', value: displayValue(supplier.phone) }, 
                    { label: 'Correo', value: displayValue(supplier.email) }, 
                    { label: 'Dirección', value: displayValue(supplier.address) }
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
