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
import { createPerson, deletePerson, getPeople, Person, restorePerson, updatePerson } from '../services';
import { displayValue } from '../utils/format';
import { validatePerson } from '../utils/form-validation';

const blank = { ubigeoCode: '', name: '', lastName: '', documentType: 'DNI', documentNumber: '', phone: '', email: '', role: 'CLI', street: '', password: '' };

export default function PeopleScreen() {
  const resource = useResource(getPeople);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Person | null>(null);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const { isDesktop } = useBreakpoint();
  const items = useMemo(() => resource.data?.filter((item) => `${item.name} ${item.lastName ?? ''} ${item.documentNumber ?? ''}`.toLowerCase().includes(query.toLowerCase())), [resource.data, query]);
  const fields: FormField[] = [
    { key: 'ubigeoCode', label: 'Ubigeo (6 dígitos)', placeholder: 'Ej: 150101', required: true },
    { key: 'role', label: 'Rol', type: 'select', options: [{ value: 'CLI', label: 'CLI (Cliente)' }, { value: 'ADM', label: 'ADM (Administrador)' }], required: true },
    { key: 'name', label: 'Nombre', placeholder: 'Ej: Juan', required: true },
    { key: 'lastName', label: 'Apellido', placeholder: 'Ej: Pérez', required: true },
    { key: 'documentType', label: 'Tipo de documento', type: 'select', options: [{ value: 'DNI', label: 'DNI' }, { value: 'CE', label: 'CE' }], required: true },
    { key: 'documentNumber', label: 'Número de documento', placeholder: 'Ej: 74561238', required: true },
    { key: 'phone', label: 'Teléfono', placeholder: 'Ej: 987654321' },
    { key: 'email', label: 'Email', placeholder: 'ejemplo@correo.com' },
    { key: 'street', label: 'Dirección', placeholder: 'Ej: Av. Las Flores 123' },
    { key: 'password', label: 'Contraseña', placeholder: 'Mínimo 6 caracteres', secureTextEntry: true },
  ];
  const openEdit = (item: Person) => { setEditing(item); setVisible(true); };
  const submit = async (values: Record<string, string>) => {
    setSaving(true);
    try {
      const payload = { ubigeoCode: values.ubigeoCode, name: values.name, lastName: values.lastName, documentType: values.documentType, documentNumber: values.documentNumber, phone: values.phone || null, email: values.email || null, role: values.role, street: values.street || null, password: values.password || null };
      if (editing) await updatePerson(editing.id, payload);
      else await createPerson(payload);
      setVisible(false); resource.reload();
    } catch (error) { Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta nuevamente.'); }
    finally { setSaving(false); }
  };
  const remove = async (id: string) => { try { await deletePerson(id); resource.reload(); } catch (error) { Alert.alert('No se pudo eliminar', error instanceof Error ? error.message : 'Intenta nuevamente.'); } };
  const restore = async (id: string) => { try { await restorePerson(id); resource.reload(); } catch (error) { Alert.alert('No se pudo restaurar', error instanceof Error ? error.message : 'Intenta nuevamente.'); } };
  const actions = (item: Person) => <RecordActions active={item.state === 'A'} onEdit={() => openEdit(item)} onDelete={() => remove(item.id)} onRestore={() => restore(item.id)} />;
  const columns: Column[] = [
    { key: 'name', title: 'Nombre completo', render: (item) => <Text style={styles.strong}>{item.name} {item.lastName}</Text> },
    { key: 'document', title: 'Documento', render: (item) => `${item.documentType ?? '-'} - ${item.documentNumber ?? '-'}` },
    { key: 'phone', title: 'Teléfono' }, { key: 'email', title: 'Correo' }, { key: 'role', title: 'Rol' },
    { key: 'state', title: 'Estado', render: (item) => <StatusBadge state={item.state} /> },
  ];
  return <ScreenContainer>
    <TopBar title="Personas" subtitle="Personas registradas en el sistema" rightElement={<View style={styles.toolbar}><View style={styles.search}><SearchBar value={query} onChangeText={setQuery} placeholder="Buscar..." /></View><Pressable style={styles.addButton} onPress={() => { setEditing(null); setVisible(true); }}><Text style={styles.addText}>+ Nueva persona</Text></Pressable></View>} />
    <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}>
      {!isDesktop && <SectionHeader title="Personas" subtitle="Personas registradas en el sistema" actionLabel="+ Nueva persona" onAction={() => { setEditing(null); setVisible(true); }} />}
      {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o documento" />}
      {resource.loading ? <LoadingState label="Cargando personas..." /> : null}
      {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
      {!resource.loading && !resource.error && !items?.length ? <EmptyState label="No hay personas que coincidan." /> : null}
      {!resource.loading && !resource.error && items?.length ? isDesktop ? <DataTable columns={columns} data={items} renderActions={actions} /> : <View style={styles.list}>{items.map((item) => { const name = `${item.name} ${item.lastName ?? ''}`.trim(); return <DataCard key={item.id} title={name} initials={name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()} state={item.state} actions={actions(item)} fields={[{ label: 'Documento', value: `${displayValue(item.documentType)} ${displayValue(item.documentNumber)}` }, { label: 'Teléfono', value: displayValue(item.phone) }, { label: 'Correo', value: displayValue(item.email) }, { label: 'Rol', value: displayValue(item.role) }]} />; })}</View> : null}
    </ScrollView>
    <EntityFormModal visible={visible} title={editing ? 'Editar persona' : 'Registrar persona'} fields={fields} initialValues={editing ? Object.fromEntries(Object.entries(editing)) : blank} submitLabel={editing ? 'Guardar cambios' : 'Guardar'} loading={saving} validate={(values) => validatePerson(values, Boolean(editing))} onClose={() => setVisible(false)} onSubmit={submit} />
  </ScreenContainer>;
}

const styles = StyleSheet.create({ content: { alignSelf: 'center', gap: 15, maxWidth: 480, padding: 20, width: '100%' }, contentDesktop: { maxWidth: 1200, padding: 32 }, list: { gap: 12 }, toolbar: { alignItems: 'center', flexDirection: 'row', gap: 16 }, search: { width: 260 }, addButton: { backgroundColor: Theme.colors.primary, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 11 }, addText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, strong: { color: '#0F3D2E', fontSize: 14, fontWeight: '700' } });
