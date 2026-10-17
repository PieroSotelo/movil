import React, { useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import DataCard from '../components/data-card';
import DataTable, { Column } from '../components/data-table';
import EmptyState from '../components/empty-state';
import EntityFormModal, { FormField } from '../components/entity-form-modal';
import ErrorState from '../components/error-state';
import LoadingState from '../components/loading-state';
import RecordActions from '../components/record-actions';
import SearchBar from '../components/search-bar';
import SectionHeader from '../components/section-header';
import ScreenContainer from '../components/screen-container';
import StatusBadge from '../components/status-badge';
import TopBar from '../components/top-bar';
import { Theme } from '../constants/theme';
import { useBreakpoint } from '../hooks/use-breakpoint';
import { useResource } from '../hooks/use-resource';
import { createSupplier, deleteSupplier, getSuppliers, restoreSupplier, Supplier, updateSupplier } from '../services';
import { displayValue } from '../utils/format';
import { validateSupplier } from '../utils/form-validation';

const blank = { commercialName: '', phone: '', email: '', ubigeoCode: '', ruc: '', address: '' };

export default function SuppliersScreen() {
  const resource = useResource(getSuppliers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const { isDesktop } = useBreakpoint();
  const items = useMemo(() => resource.data?.filter((item) => `${item.commercialName} ${item.ruc}`.toLowerCase().includes(query.toLowerCase())), [resource.data, query]);
  const fields: FormField[] = [
    { key: 'commercialName', label: 'Nombre comercial', required: true },
    { key: 'ruc', label: 'RUC', required: true },
    { key: 'phone', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { key: 'ubigeoCode', label: 'Código Ubigeo' },
    { key: 'address', label: 'Dirección' },
  ];
  const submit = async (values: Record<string, string>) => {
    setSaving(true);
    try {
      const payload = { commercialName: values.commercialName, phone: values.phone || '', email: values.email || '', ubigeoCode: values.ubigeoCode || '', ruc: values.ruc, address: values.address || '' };
      if (editing) await updateSupplier(editing.id, payload);
      else await createSupplier(payload);
      setVisible(false); resource.reload();
    } catch (error) { Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta nuevamente.'); }
    finally { setSaving(false); }
  };
  const remove = async (id: string) => { try { await deleteSupplier(id); resource.reload(); } catch (error) { Alert.alert('No se pudo eliminar', error instanceof Error ? error.message : 'Intenta nuevamente.'); } };
  const restore = async (id: string) => { try { await restoreSupplier(id); resource.reload(); } catch (error) { Alert.alert('No se pudo restaurar', error instanceof Error ? error.message : 'Intenta nuevamente.'); } };
  const actions = (item: Supplier) => <RecordActions active={item.state === 'A'} onEdit={() => { setEditing(item); setVisible(true); }} onDelete={() => remove(item.id)} onRestore={() => restore(item.id)} />;
  const columns: Column[] = [
    { key: 'commercialName', title: 'Nombre comercial', width: 220, render: (item) => <Text style={styles.strong}>{item.commercialName}</Text> },
    { key: 'ruc', title: 'RUC', width: 140 }, { key: 'phone', title: 'Teléfono', width: 140 }, { key: 'email', title: 'Correo', width: 220 }, { key: 'address', title: 'Dirección', width: 220 }, { key: 'state', title: 'Estado', render: (item) => <StatusBadge state={item.state} /> },
  ];
  return <ScreenContainer>
    <TopBar title="Proveedores" subtitle="Contactos comerciales registrados" rightElement={<View style={styles.toolbar}><View style={styles.search}><SearchBar value={query} onChangeText={setQuery} placeholder="Buscar..." /></View><Pressable style={styles.addButton} onPress={() => { setEditing(null); setVisible(true); }}><Text style={styles.addText}>+ Nuevo proveedor</Text></Pressable></View>} />
    <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}>
      {!isDesktop && <SectionHeader title="Proveedores" subtitle="Contactos comerciales registrados" actionLabel="+ Nuevo proveedor" onAction={() => { setEditing(null); setVisible(true); }} />}
      {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o RUC" />}
      {resource.loading ? <LoadingState label="Cargando proveedores..." /> : null}
      {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
      {!resource.loading && !resource.error && !items?.length ? <EmptyState label="No hay proveedores que coincidan." /> : null}
      {!resource.loading && !resource.error && items?.length ? isDesktop ? <DataTable columns={columns} data={items} renderActions={actions} /> : <View style={styles.list}>{items.map((item) => <DataCard key={item.id} title={item.commercialName} icon="storefront-outline" state={item.state} actions={actions(item)} fields={[{ label: 'RUC', value: displayValue(item.ruc) }, { label: 'Teléfono', value: displayValue(item.phone) }, { label: 'Correo', value: displayValue(item.email) }, { label: 'Dirección', value: displayValue(item.address) }]} />)}</View> : null}
    </ScrollView>
    <EntityFormModal visible={visible} title={editing ? 'Editar proveedor' : 'Crear nuevo proveedor'} fields={fields} initialValues={editing ? Object.fromEntries(Object.entries(editing)) : blank} submitLabel={editing ? 'Guardar cambios' : 'Crear proveedor'} loading={saving} validate={validateSupplier} onClose={() => setVisible(false)} onSubmit={submit} />
  </ScreenContainer>;
}

const styles = StyleSheet.create({ content: { alignSelf: 'center', gap: 15, maxWidth: 480, padding: 20, width: '100%' }, contentDesktop: { maxWidth: 1200, padding: 32 }, list: { gap: 12 }, toolbar: { alignItems: 'center', flexDirection: 'row', gap: 16 }, search: { width: 260 }, addButton: { backgroundColor: Theme.colors.primary, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 11 }, addText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, strong: { color: '#0F3D2E', fontSize: 14, fontWeight: '700' } });
