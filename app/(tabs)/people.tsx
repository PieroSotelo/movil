import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import DataCard from '@/components/data-card';
import DataTable, { type Column } from '@/components/data-table';
import EmptyState from '@/components/empty-state';
import EntityFormModal, { FormField } from '@/components/entity-form-modal';
import ErrorState from '@/components/error-state';
import LoadingState from '@/components/loading-state';
import RecordActions from '@/components/record-actions';
import SearchBar from '@/components/search-bar';
import SectionHeader from '@/components/section-header';
import { AppButton, ScreenContainer } from '@/components/common';
import StatusBadge from '@/components/status-badge';
import TopBar from '@/components/top-bar';
import { colors } from '@/constants/colors';
import { APP_ROUTES } from '@/constants/config';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useEntityFilter } from '@/hooks/use-entity-filter';
import { useResource } from '@/hooks/use-resource';
import { createPerson, deletePerson, getPeople, restorePerson, updatePerson } from '@/services/people.service';
import type { Person, PersonInput } from '@/types';
import { displayValue } from '@/utils/format';
import { validatePerson } from '@/utils/form-validation';
import { showMessage } from '@/utils/feedback';

const blank = { ubigeoCode: '', name: '', lastName: '', documentType: 'DNI', documentNumber: '', phone: '', email: '', role: 'CLI', street: '', password: '' };

type PersonNotificationType = 'created' | 'updated' | 'deactivated';

interface PersonNotification {
  id: string;
  type: PersonNotificationType;
  title: string;
  message: string;
  createdAt: Date;
  read: boolean;
}

export default function PeopleScreen() {
  const resource = useResource(getPeople);
  const [editing, setEditing] = useState<Person | null>(null);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<PersonNotification | null>(null);
  const [notifications, setNotifications] = useState<PersonNotification[]>([]);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const notificationSequence = useRef(0);
  const { isDesktop } = useBreakpoint();
  const getSearchText = useCallback(
    (item: Person) => `${item.name} ${item.lastName ?? ''} ${item.documentNumber ?? ''}`,
    []
  );
  const { query, setQuery, filteredItems: items } = useEntityFilter({
    items: resource.data,
    getSearchText,
  });
  const unreadCount = notifications.filter((item) => !item.read).length;

  const openNotifications = () => {
    setNotificationsVisible(true);
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  };

  const notificationButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unreadCount ? `Notificaciones, ${unreadCount} sin leer` : 'Notificaciones'}
      onPress={openNotifications}
      style={styles.notificationButton}
    >
      <Ionicons name="notifications-outline" size={21} color={Theme.colors.primaryDark} />
      {unreadCount > 0 ? (
        <View style={styles.notificationCount}>
          <Text style={styles.notificationCountText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );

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
    { key: 'password', label: 'Contraseña', placeholder: 'Entre 6 y 64 caracteres', secureTextEntry: true },
  ];

  const openEdit = (item: Person) => {
    setNotification(null);
    setEditing(item);
    setVisible(true);
  };

  const addNotification = (type: PersonNotificationType, title: string, message: string) => {
    notificationSequence.current += 1;
    const newNotification: PersonNotification = {
      id: `${notificationSequence.current}`,
      type,
      title,
      message,
      createdAt: new Date(),
      read: false,
    };
    setNotification(newNotification);
    setNotifications((current) => [newNotification, ...current].slice(0, 20));
  };

  const submit = async (values: Record<string, string>) => {
    const validationErrors = validatePerson(values, Boolean(editing));
    const firstError = Object.values(validationErrors)[0];
    if (firstError) {
      showMessage('Datos inválidos', firstError);
      return;
    }

    setSaving(true);
    try {
      const cleanName = values.name.trim();
      const cleanLastName = values.lastName.trim();
      const payload: PersonInput = {
        ubigeoCode: values.ubigeoCode.trim(),
        name: cleanName,
        lastName: cleanLastName,
        documentType: values.documentType.trim(),
        documentNumber: values.documentNumber.trim(),
        phone: values.phone?.trim() || null,
        email: values.email?.trim() || null,
        role: values.role.trim(),
        street: values.street?.trim() || null,
      };
      if (values.password) payload.password = values.password;
      if (editing) await updatePerson(editing.id, payload);
      else await createPerson(payload);
      addNotification(
        editing ? 'updated' : 'created',
        editing ? 'Persona actualizada' : 'Persona registrada',
        editing
          ? `Los datos de ${cleanName} ${cleanLastName} se actualizaron correctamente.`
          : `${cleanName} ${cleanLastName} se registró correctamente.`,
      );
      setVisible(false);
      resource.reload();
    } catch (error) {
      showMessage('No se pudo guardar', error instanceof Error ? error.message : 'Intenta nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (person: Person) => {
    try {
      await deletePerson(person.id);
      addNotification(
        'deactivated',
        'Persona desactivada',
        `${person.name} ${person.lastName ?? ''} ahora está inactiva.`,
      );
      resource.reload();
    } catch (error) {
      showMessage('No se pudo eliminar', error instanceof Error ? error.message : 'Intenta nuevamente.');
    }
  };

  const restore = async (id: string) => {
    try {
      await restorePerson(id);
      resource.reload();
    } catch (error) {
      showMessage('No se pudo restaurar', error instanceof Error ? error.message : 'Intenta nuevamente.');
    }
  };

  const actions = (item: Person) => (
    <RecordActions active={item.state === 'A'} onEdit={() => openEdit(item)} onDelete={() => remove(item)} onRestore={() => restore(item.id)} />
  );

  const columns: Column<Person>[] = [
    { key: 'name', title: 'Nombre completo', render: (item) => <Text style={styles.strong}>{item.name} {item.lastName}</Text> },
    { key: 'document', title: 'Documento', render: (item) => `${item.documentType ?? '-'} - ${item.documentNumber ?? '-'}` },
    { key: 'phone', title: 'Teléfono' },
    { key: 'email', title: 'Correo' },
    { key: 'role', title: 'Rol' },
    { key: 'state', title: 'Estado', render: (item) => <StatusBadge state={item.state} /> },
  ];

  return (
    <ScreenContainer>
      <TopBar
        title="Personas"
        subtitle="Personas registradas en el sistema"
        rightElement={
          <View style={styles.toolbar}>
            <View style={styles.search}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar..." />
            </View>
            {notificationButton}
            <Pressable
              style={styles.reportButton}
              onPress={() => router.push(APP_ROUTES.reports)}
              accessibilityRole="button"
              accessibilityLabel="Ir a reportes"
            >
              <Ionicons name="document-text-outline" size={16} color={colors.primary} />
              <Text style={styles.reportText}>Reportes</Text>
            </Pressable>
            <AppButton
              title="+ Nueva persona"
              variant="secondary"
              style={styles.addButton}
              labelStyle={styles.addText}
              onPress={() => {
                setNotification(null);
                setEditing(null);
                setVisible(true);
              }}
            />
          </View>
        }
      />
      <ScrollView
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
        refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={Theme.colors.primary} />}
      >
        {!isDesktop && (
          <View style={styles.mobileActions}>
            <Pressable
              style={styles.reportButtonMobile}
              onPress={() => router.push(APP_ROUTES.reports)}
              accessibilityRole="button"
              accessibilityLabel="Ver reportes"
            >
              <Ionicons name="document-text-outline" size={15} color={colors.primary} />
              <Text style={styles.reportText}>Ver Reportes</Text>
            </Pressable>
          </View>
        )}
        {!isDesktop && (
          <SectionHeader
            title="Personas"
            subtitle="Personas registradas en el sistema"
            rightElement={notificationButton}
            actionLabel="+ Nueva persona"
            onAction={() => {
              setNotification(null);
              setEditing(null);
              setVisible(true);
            }}
          />
        )}
        {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o documento" />}
        {notification ? (
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notification}>
            <View style={styles.successIcon}>
              <Ionicons name={notification.type === 'deactivated' ? 'person-remove-outline' : 'checkmark'} size={18} color={colors.textOnDark} />
            </View>
            <View style={styles.notificationCopy}>
              <Text style={styles.notificationTitle}>{notification.title}</Text>
              <Text style={styles.notificationText}>{notification.message}</Text>
            </View>
            <Pressable onPress={() => setNotification(null)} accessibilityRole="button" accessibilityLabel="Cerrar aviso" hitSlop={8} style={styles.dismissButton}>
              <Ionicons name="close" size={20} color={colors.successText} />
            </Pressable>
          </View>
        ) : null}
        {resource.loading ? <LoadingState label="Cargando personas..." /> : null}
        {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
        {!resource.loading && !resource.error && !items.length ? <EmptyState label="No hay personas que coincidan." /> : null}
        {!resource.loading && !resource.error && items.length ? (
          isDesktop ? (
            <DataTable columns={columns} data={items} renderActions={actions} />
          ) : (
            <View style={styles.list}>
              {items.map((item) => {
                const name = `${item.name} ${item.lastName ?? ''}`.trim();
                return (
                  <DataCard
                    key={item.id}
                    title={name}
                    initials={name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                    state={item.state}
                    actions={actions(item)}
                    fields={[
                      { label: 'Documento', value: `${displayValue(item.documentType)} ${displayValue(item.documentNumber)}` },
                      { label: 'Teléfono', value: displayValue(item.phone) },
                      { label: 'Correo', value: displayValue(item.email) },
                      { label: 'Rol', value: displayValue(item.role) },
                    ]}
                  />
                );
              })}
            </View>
          )
        ) : null}
      </ScrollView>
      <EntityFormModal
        visible={visible}
        title={editing ? 'Editar persona' : 'Registrar persona'}
        fields={fields}
        initialValues={editing ? Object.fromEntries(Object.entries(editing)) : blank}
        submitLabel={editing ? 'Guardar cambios' : 'Guardar'}
        loading={saving}
        validate={(values) => validatePerson(values, Boolean(editing))}
        onClose={() => setVisible(false)}
        onSubmit={submit}
      />
      <Modal visible={notificationsVisible} transparent animationType="fade" onRequestClose={() => setNotificationsVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.notificationPanel}>
            <View style={styles.panelHeader}>
              <View style={styles.panelHeading}>
                <View style={styles.panelIcon}><Ionicons name="notifications" size={20} color={Theme.colors.primary} /></View>
                <View>
                  <Text style={styles.panelTitle}>Notificaciones</Text>
                  <Text style={styles.panelSubtitle}>
                    {notifications.length ? `${notifications.length} ${notifications.length === 1 ? 'aviso' : 'avisos'} recientes` : 'Mantente al día con tus registros'}
                  </Text>
                </View>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Cerrar notificaciones" onPress={() => setNotificationsVisible(false)} hitSlop={8} style={styles.closePanelButton}>
                <Ionicons name="close" size={22} color={Theme.colors.muted} />
              </Pressable>
            </View>
            {notifications.length ? (
              <ScrollView style={styles.notificationList} contentContainerStyle={styles.notificationListContent}>
                {notifications.map((item) => (
                  <View key={item.id} style={[styles.notificationItem, !item.read && styles.unreadNotification]}>
                    <View style={styles.itemIcon}>
                      <Ionicons name={item.type === 'deactivated' ? 'person-remove-outline' : item.type === 'created' ? 'person-add-outline' : 'create-outline'} size={19} color={Theme.colors.primary} />
                    </View>
                    <View style={styles.itemCopy}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <Text style={styles.itemMessage}>{item.message}</Text>
                      <Text style={styles.itemTime}>{item.createdAt.toLocaleString()}</Text>
                    </View>
                    {!item.read ? <View accessibilityLabel="No leída" style={styles.unreadDot} /> : null}
                  </View>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyNotifications}>
                <View style={styles.emptyIcon}><Ionicons name="notifications-off-outline" size={27} color={Theme.colors.muted} /></View>
                <Text style={styles.emptyTitle}>Aún no hay notificaciones</Text>
                <Text style={styles.emptyMessage}>Aquí aparecerán los avisos cuando registres, actualices o desactives una persona.</Text>
              </View>
            )}
            {notifications.length ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Borrar historial de notificaciones"
                style={styles.clearButton}
                onPress={() => {
                  setNotifications([]);
                  setNotification(null);
                }}
              >
                <Ionicons name="trash-outline" size={16} color={Theme.colors.danger} />
                <Text style={styles.clearButtonText}>Borrar historial</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { alignSelf: 'center', gap: 15, maxWidth: 480, padding: 20, width: '100%' },
  contentDesktop: { maxWidth: 1200, padding: 32 },
  list: { gap: 12 },
  toolbar: { alignItems: 'center', flexDirection: 'row', gap: 16 },
  search: { width: 260 },
  addButton: { backgroundColor: Theme.colors.primary, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 11 },
  addText: { color: colors.textOnDark, fontSize: 12, fontWeight: '800' },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  reportButtonMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  mobileActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: -5,
  },
  reportText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  notificationButton: { alignItems: 'center', backgroundColor: Theme.colors.primarySoft, borderRadius: 14, height: 44, justifyContent: 'center', width: 44 },
  notificationCount: { alignItems: 'center', backgroundColor: Theme.colors.danger, borderColor: colors.textOnDark, borderRadius: 10, borderWidth: 1.5, height: 19, justifyContent: 'center', minWidth: 19, paddingHorizontal: 4, position: 'absolute', right: -3, top: -4 },
  notificationCountText: { color: colors.textOnDark, fontSize: 10, fontWeight: '800' },
  notification: { alignItems: 'flex-start', backgroundColor: colors.successSoft, borderColor: colors.successBorder, borderRadius: 12, borderWidth: 1, flexDirection: 'row', gap: 12, padding: 14 },
  successIcon: { alignItems: 'center', backgroundColor: Theme.colors.primary, borderRadius: 18, height: 34, justifyContent: 'center', marginTop: 1, width: 34 },
  notificationCopy: { flex: 1, gap: 3 },
  notificationTitle: { color: colors.successText, fontSize: 14, fontWeight: '800' },
  notificationText: { color: colors.successText, flex: 1, fontSize: 13, lineHeight: 19 },
  dismissButton: { padding: 2 },
  modalBackdrop: { alignItems: 'center', backgroundColor: colors.modalBackdrop, flex: 1, justifyContent: 'center', padding: 20 },
  notificationPanel: { backgroundColor: Theme.colors.surface, borderRadius: 20, maxHeight: '80%', maxWidth: 480, overflow: 'hidden', width: '100%' },
  panelHeader: { alignItems: 'center', borderBottomColor: Theme.colors.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', padding: 18 },
  panelHeading: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  panelIcon: { alignItems: 'center', backgroundColor: Theme.colors.primarySoft, borderRadius: 22, height: 42, justifyContent: 'center', width: 42 },
  panelTitle: { color: Theme.colors.text, fontSize: 17, fontWeight: '800' },
  panelSubtitle: { color: Theme.colors.muted, fontSize: 12, marginTop: 3 },
  closePanelButton: { padding: 4 },
  notificationList: { maxHeight: 420 },
  notificationListContent: { padding: 14 },
  notificationItem: { alignItems: 'flex-start', backgroundColor: colors.surface, borderColor: Theme.colors.border, borderRadius: 14, borderWidth: 1, flexDirection: 'row', gap: 11, marginBottom: 10, padding: 13 },
  unreadNotification: { backgroundColor: colors.surfaceSuccessLight, borderColor: colors.borderSuccessLight },
  itemIcon: { alignItems: 'center', backgroundColor: Theme.colors.primarySoft, borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
  itemCopy: { flex: 1, gap: 4 },
  itemTitle: { color: Theme.colors.text, fontSize: 13, fontWeight: '800' },
  itemMessage: { color: Theme.colors.muted, fontSize: 12, lineHeight: 18 },
  itemTime: { color: Theme.colors.muted, fontSize: 10, marginTop: 3 },
  unreadDot: { backgroundColor: Theme.colors.primary, borderRadius: 4, height: 8, marginTop: 4, width: 8 },
  emptyNotifications: { alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 34 },
  emptyIcon: { alignItems: 'center', backgroundColor: colors.surfaceSlateSoft, borderRadius: 28, height: 56, justifyContent: 'center', marginBottom: 4, width: 56 },
  emptyTitle: { color: Theme.colors.text, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  emptyMessage: { color: Theme.colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  clearButton: { alignItems: 'center', borderTopColor: Theme.colors.border, borderTopWidth: 1, flexDirection: 'row', gap: 7, justifyContent: 'center', padding: 15 },
  clearButtonText: { color: Theme.colors.danger, fontSize: 12, fontWeight: '700' },
  strong: { color: colors.primary, fontSize: 14, fontWeight: '700' },
});
