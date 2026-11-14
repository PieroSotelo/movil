import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DataTable, { Column } from '@/components/data-table';
import EmptyState from '@/components/empty-state';
import ErrorState from '@/components/error-state';
import FilterChips from '@/components/filter-chips';
import LoadingState from '@/components/loading-state';
import RecordActions from '@/components/record-actions';
import SearchBar from '@/components/search-bar';
import SectionHeader from '@/components/section-header';
import ScreenContainer from '@/components/screen-container';
import StatusBadge from '@/components/status-badge';
import TopBar from '@/components/top-bar';
import ToastFeedback, { ToastType } from '@/components/common/toast-feedback';
import SupplierAuditModal from '@/components/supplier/supplier-audit-modal';
import SupplierCard from '@/components/supplier/supplier-card';
import SupplierFormModal from '@/components/supplier/supplier-form-modal';
import { Theme } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  restoreSupplier,
  Supplier,
  SupplierInput,
  updateSupplier,
} from '@/services';
import { NativeDeviceService } from '@/services/native-device.service';
import { NotificationService } from '@/services/notification.service';
import { SupplierLocalService } from '@/services/supplier-local.service';
import { displayValue } from '@/utils/format';

export default function SuppliersScreen() {
  const [data, setData] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [cacheDate, setCacheDate] = useState<string | null>(null);

  // Filtros y búsqueda
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  // Modales
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [auditTarget, setAuditTarget] = useState<Supplier | null>(null);
  const [saving, setSaving] = useState(false);

  // Fotos locales mapeadas por supplier.id
  const [photosMap, setPhotosMap] = useState<Record<string, string>>({});

  // Toast Feedback no bloqueante
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('info');

  const { isDesktop } = useBreakpoint();

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  // Carga inicial y fotos locales
  const loadPhotos = useCallback(async () => {
    const photos = await SupplierLocalService.getSupplierPhotosMap();
    setPhotosMap(photos);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getSuppliers();
      setData(response);
      setIsOffline(false);
      // Persistir en caché local para soporte offline
      await SupplierLocalService.setCachedSuppliers(response);
      await loadPhotos();
    } catch (err) {
      // Fallback a caché offline si la red falla
      const cached = await SupplierLocalService.getCachedSuppliers();
      if (cached && cached.suppliers && cached.suppliers.length > 0) {
        setData(cached.suppliers);
        setIsOffline(true);
        setCacheDate(cached.savedAt);
        await loadPhotos();
      } else {
        setError(err instanceof Error ? err : new Error('No se pudo conectar con el servidor.'));
      }
    } finally {
      setLoading(false);
    }
  }, [loadPhotos]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    NotificationService.init();
  }, [loadData]);

  // Filtrado reactivo por texto y estado
  const filteredItems = useMemo(() => {
    return data.filter((item) => {
      const searchTarget = `${item.commercialName} ${item.ruc} ${item.address || ''}`.toLowerCase();
      const matchesQuery = searchTarget.includes(query.toLowerCase());
      const matchesFilter =
        filter === 'Todos' ||
        (filter === 'Activos' ? item.state === 'A' : item.state !== 'A');
      return matchesQuery && matchesFilter;
    });
  }, [data, query, filter]);

  // Guardado (Creación / Edición)
  const handleSubmit = async (payload: SupplierInput, photoUri: string | null) => {
    setSaving(true);
    try {
      let targetId: string | undefined;

      if (editing) {
        await updateSupplier(editing.id, payload);
        targetId = editing.id;
        showToast(`Proveedor "${payload.commercialName}" actualizado exitosamente.`, 'success');
      } else {
        const created = await createSupplier(payload);
        targetId = created?.id;
        showToast(`Proveedor "${payload.commercialName}" registrado exitosamente.`, 'success');
      }

      // Guardar o eliminar foto local asociada al proveedor
      if (targetId) {
        if (photoUri) {
          await SupplierLocalService.saveSupplierPhoto(targetId, photoUri);
        } else {
          await SupplierLocalService.deleteSupplierPhoto(targetId);
        }
      }

      // Limpiar borrador tras guardar satisfactoriamente
      await SupplierLocalService.clearSupplierDraft();

      // Disparar notificación local inmediata
      await NotificationService.notifySupplierSaved(payload.commercialName, payload.ruc, !!editing);

      setFormVisible(false);
      setEditing(null);
      await loadData();
    } catch (err) {
      await NativeDeviceService.triggerHaptic('error');
      showToast(err instanceof Error ? err.message : 'No se pudo guardar el proveedor.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Eliminación lógica
  const handleRemove = async (id: string) => {
    try {
      await deleteSupplier(id);
      showToast('Proveedor inactivado correctamente.', 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo inactivar el proveedor.', 'error');
    }
  };

  // Restauración
  const handleRestore = async (id: string) => {
    try {
      await restoreSupplier(id);
      showToast('Proveedor restaurado correctamente.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo restaurar el proveedor.', 'error');
    }
  };

  // Acciones para la vista de escritorio (DataTable)
  const desktopActions = (item: Supplier) => (
    <View style={styles.desktopActionsRow}>
      <Pressable
        style={styles.desktopActionBtn}
        onPress={() => setAuditTarget(item)}
        accessibilityLabel="Recordatorio de auditoría"
      >
        <Ionicons name="notifications-outline" size={17} color="#D97706" />
      </Pressable>
      <RecordActions
        active={item.state === 'A'}
        onEdit={() => {
          setEditing(item);
          setFormVisible(true);
        }}
        onDelete={() => handleRemove(item.id)}
        onRestore={() => handleRestore(item.id)}
      />
    </View>
  );

  const desktopColumns: Column[] = [
    {
      key: 'photo',
      title: 'Foto / Logo',
      width: 90,
      render: (item: Supplier) => {
        const photo = photosMap[item.id];
        return (
          <View style={styles.tableAvatarContainer}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.tableAvatarImage} resizeMode="cover" />
            ) : (
              <View style={styles.tableAvatarPlaceholder}>
                <Ionicons name="storefront-outline" size={16} color={Theme.colors.primaryDark} />
              </View>
            )}
          </View>
        );
      },
    },
    {
      key: 'commercialName',
      title: 'Nombre comercial',
      width: 220,
      render: (item: Supplier) => <Text style={styles.strongText}>{item.commercialName}</Text>,
    },
    { key: 'ruc', title: 'RUC', width: 130 },
    {
      key: 'phone',
      title: 'Teléfono',
      width: 140,
      render: (item: Supplier) => (
        <Pressable
          style={styles.tablePhoneRow}
          onPress={() => item.phone && NativeDeviceService.callPhone(item.phone)}
          disabled={!item.phone}
        >
          <Ionicons name="call-outline" size={13} color={item.phone ? Theme.colors.primary : Theme.colors.muted} />
          <Text style={[styles.tablePhoneText, !item.phone && styles.textMuted]}>
            {displayValue(item.phone)}
          </Text>
        </Pressable>
      ),
    },
    { key: 'email', title: 'Correo', width: 200 },
    { key: 'address', title: 'Dirección', width: 220 },
    {
      key: 'state',
      title: 'Estado',
      width: 110,
      render: (item: Supplier) => <StatusBadge state={item.state} />,
    },
  ];

  return (
    <ScreenContainer>
      {/* Toast Feedback animado superior */}
      <ToastFeedback
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
      />

      <TopBar
        title="Proveedores"
        subtitle="Contactos comerciales y de campo homologados"
        rightElement={
          <View style={styles.toolbar}>
            <View style={styles.desktopSearch}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o RUC..." />
            </View>
            <Pressable
              style={styles.reportButton}
              onPress={() => router.push('/reportes')}
            >
              <Ionicons name="document-text-outline" size={16} color="#0F3D2E" />
              <Text style={styles.reportText}>Reportes</Text>
            </Pressable>
            <Pressable
              style={styles.addButton}
              onPress={() => {
                setEditing(null);
                setFormVisible(true);
              }}
            >
              <Text style={styles.addText}>+ Nuevo proveedor</Text>
            </Pressable>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadData}
            tintColor={Theme.colors.primary}
          />
        }
      >
        {/* Banner de Modo Offline si aplica */}
        {isOffline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={20} color="#92400E" />
            <View style={{ flex: 1 }}>
              <Text style={styles.offlineBannerTitle}>Modo sin conexión activado</Text>
              <Text style={styles.offlineBannerSub}>
                Mostrando datos guardados en la memoria local del dispositivo
                {cacheDate ? ` (${new Date(cacheDate).toLocaleDateString()})` : ''}.
              </Text>
            </View>
          </View>
        )}

        {/* Encabezado y búsqueda móvil */}
        {!isDesktop && (
          <View style={styles.mobileActions}>
            <Pressable
              style={styles.reportButtonMobile}
              onPress={() => router.push('/reportes')}
            >
              <Ionicons name="document-text-outline" size={15} color="#0F3D2E" />
              <Text style={styles.reportText}>Ver Reportes</Text>
            </Pressable>
          </View>
        )}
        {!isDesktop && (
          <SectionHeader
            title="Proveedores"
            subtitle="Contactos comerciales y de campo"
            actionLabel="+ Nuevo proveedor"
            onAction={() => {
              setEditing(null);
              setFormVisible(true);
            }}
          />
        )}

        {!isDesktop && (
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar por nombre comercial o RUC"
          />
        )}

        {/* Filtros de estado */}
        <FilterChips value={filter} onChange={setFilter} />

        {/* Estados de carga y error */}
        {loading && !data.length ? <LoadingState label="Cargando proveedores..." /> : null}

        {!loading && error && !data.length ? (
          <ErrorState message={error.message} onRetry={loadData} />
        ) : null}

        {!loading && !error && !filteredItems.length ? (
          <EmptyState label="No se encontraron proveedores con los filtros actuales." />
        ) : null}

        {/* Lista de Proveedores */}
        {filteredItems.length > 0 ? (
          isDesktop ? (
            <DataTable
              columns={desktopColumns}
              data={filteredItems}
              renderActions={desktopActions}
            />
          ) : (
            <View style={styles.list}>
              {filteredItems.map((item) => (
                <SupplierCard
                  key={item.id}
                  supplier={item}
                  photoUri={photosMap[item.id]}
                  onEdit={(target) => {
                    setEditing(target);
                    setFormVisible(true);
                  }}
                  onDelete={handleRemove}
                  onRestore={handleRestore}
                  onAuditReminder={(target) => setAuditTarget(target)}
                  onFeedback={(msg, variant) => showToast(msg, variant || 'info')}
                />
              ))}
            </View>
          )
        ) : null}
      </ScrollView>

      {/* Modal especializado de Proveedor (Cámara, Galería, Borrador, Validación) */}
      <SupplierFormModal
        visible={formVisible}
        editing={editing}
        initialPhotoUri={editing ? photosMap[editing.id] : null}
        loading={saving}
        onClose={() => {
          setFormVisible(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      {/* Modal para programar recordatorios nativos de auditoría */}
      <SupplierAuditModal
        visible={!!auditTarget}
        supplier={auditTarget}
        onClose={() => setAuditTarget(null)}
        onScheduled={(msg) => showToast(msg, 'success')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    gap: 15,
    maxWidth: 480,
    padding: 20,
    width: '100%',
  },
  contentDesktop: {
    maxWidth: 1200,
    padding: 32,
  },
  list: {
    gap: 14,
  },
  toolbar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  desktopSearch: {
    width: 260,
  },
  addButton: {
    backgroundColor: Theme.colors.primary,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  addText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5EC',
    borderColor: '#A8D5B5',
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
    backgroundColor: '#E8F5EC',
    borderColor: '#A8D5B5',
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
  reportText: {
    color: '#0F3D2E',
    fontSize: 12,
    fontWeight: '700',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: Theme.radius.md,
    padding: 12,
  },
  offlineBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  offlineBannerSub: {
    fontSize: 11,
    color: '#B45309',
  },
  desktopActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  desktopActionBtn: {
    padding: 3,
  },
  tableAvatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: Theme.colors.primarySoft,
  },
  tableAvatarImage: {
    width: '100%',
    height: '100%',
  },
  tableAvatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  strongText: {
    color: '#0F3D2E',
    fontSize: 14,
    fontWeight: '700',
  },
  tablePhoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tablePhoneText: {
    fontSize: 13,
    color: Theme.colors.text,
  },
  textMuted: {
    color: Theme.colors.muted,
  },
});
