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
import { getPeople } from '../services';
import { displayValue } from '../utils/format';

export default function PeopleScreen() {
  const resource = useResource(getPeople);
  const [query, setQuery] = useState('');
  const { isDesktop } = useBreakpoint();

  const items = useMemo(() => resource.data?.filter((item) => 
    `${item.name} ${item.lastName ?? ''} ${item.documentNumber}`.toLowerCase().includes(query.toLowerCase())
  ), [resource.data, query]);

  const desktopColumns: Column[] = [
    { key: 'name', title: 'Nombre Completo', render: (item) => <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F3D2E' }}>{item.name} {item.lastName}</Text> },
    { key: 'document', title: 'Documento', render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.documentType} - {item.documentNumber}</Text> },
    { key: 'phone', title: 'Teléfono', render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.phone}</Text> },
    { key: 'email', title: 'Correo', render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.email}</Text> },
    { key: 'role', title: 'Rol', render: (item) => <Text style={{ fontSize: 14, fontWeight: '500', color: '#334D43' }}>{item.role}</Text> },
    { key: 'state', title: 'Estado', render: (item) => <StatusBadge state={item.state} /> },
  ];

  return (
    <ScreenContainer>
      <TopBar 
        title="Personas" 
        subtitle="Personas registradas en el sistema" 
        rightElement={
          <View style={{ width: 300 }}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o documento" />
          </View>
        } 
      />
      <ScrollView 
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} 
        refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}
      >
        {!isDesktop && <SectionHeader title="Personas" subtitle="Personas registradas en el sistema" />}
        {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o documento" />}
        
        {resource.loading ? <LoadingState label="Cargando personas..." /> : null}
        {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
        {!resource.loading && !resource.error && !items?.length ? <EmptyState label="No hay personas que coincidan." /> : null}
        
        {!resource.loading && !resource.error && items?.length ? (
          isDesktop ? (
            <DataTable columns={desktopColumns} data={items} />
          ) : (
            <View style={styles.list}>
              {items.map((person) => { 
                const fullName = `${person.name} ${person.lastName ?? ''}`.trim(); 
                return <DataCard 
                  key={person.id} 
                  title={fullName} 
                  initials={fullName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()} 
                  state={person.state} 
                  fields={[
                    { label: 'Documento', value: `${displayValue(person.documentType)} ${displayValue(person.documentNumber)}` }, 
                    { label: 'Teléfono', value: displayValue(person.phone) }, 
                    { label: 'Correo', value: displayValue(person.email) }, 
                    { label: 'Rol', value: displayValue(person.role) }
                  ]} 
                />; 
              })}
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
