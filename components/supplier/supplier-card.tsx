import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Theme } from '../../constants/theme';
import type { Supplier } from '@/types';
import { NativeDeviceService } from '../../services/native-device.service';
import { displayValue } from '../../utils/format';
import { confirmAction } from '@/utils/feedback';
import StatusBadge from '../status-badge';

interface SupplierCardProps {
  supplier: Supplier;
  photoUri?: string | null;
  onEdit: (supplier: Supplier) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onAuditReminder: (supplier: Supplier) => void;
  onFeedback: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export default function SupplierCard({
  supplier,
  photoUri,
  onEdit,
  onDelete,
  onRestore,
  onAuditReminder,
  onFeedback,
}: SupplierCardProps) {
  const isActive = supplier.state === 'A';

  const handleCall = async () => {
    if (!supplier.phone) {
      onFeedback('Este proveedor no tiene teléfono registrado.', 'warning');
      return;
    }
    const success = await NativeDeviceService.callPhone(supplier.phone);
    if (!success) {
      onFeedback(`No se pudo iniciar la llamada al ${supplier.phone}.`, 'info');
    }
  };

  const handleWhatsApp = async () => {
    if (!supplier.phone) {
      onFeedback('Este proveedor no tiene número telefónico para WhatsApp.', 'warning');
      return;
    }
    const success = await NativeDeviceService.openWhatsApp(supplier.phone, supplier.commercialName);
    if (!success) {
      onFeedback('No se pudo abrir WhatsApp en este dispositivo o navegador.', 'info');
    }
  };

  const handleEmail = async () => {
    if (!supplier.email) {
      onFeedback('Este proveedor no tiene correo registrado.', 'warning');
      return;
    }
    const success = await NativeDeviceService.sendEmail(supplier.email, supplier.commercialName);
    if (!success) {
      onFeedback('No se pudo abrir una aplicación de correo en este dispositivo o navegador.', 'info');
    }
  };

  const confirmDelete = () => {
    void NativeDeviceService.triggerHaptic('warning');
    confirmAction(
      'Inactivar proveedor',
      `¿Deseas inactivar a ${supplier.commercialName}?`,
      'Inactivar',
      true,
      () => {
        void NativeDeviceService.triggerHaptic('heavy');
        onDelete(supplier.id);
      },
    );
  };

  const confirmRestore = () => {
    void NativeDeviceService.triggerHaptic('light');
    confirmAction(
      'Restaurar proveedor',
      `¿Deseas restaurar a ${supplier.commercialName}?`,
      'Restaurar',
      false,
      () => {
        void NativeDeviceService.triggerHaptic('medium');
        onRestore(supplier.id);
      },
    );
  };

  return (
    <View style={styles.card}>
      {/* Header con Foto/Icono y Datos Principales */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatarImage} resizeMode="cover" />
          ) : (
            <View style={styles.iconCircle}>
              <Ionicons name="storefront-outline" size={22} color={Theme.colors.primaryDark} />
            </View>
          )}
        </View>

        <View style={styles.headerInfo}>
          <Text style={styles.commercialName} numberOfLines={1}>
            {supplier.commercialName}
          </Text>
          <View style={styles.rucBadge}>
            <Ionicons name="barcode-outline" size={13} color={Theme.colors.muted} />
            <Text style={styles.rucText}>RUC: {displayValue(supplier.ruc)}</Text>
          </View>
        </View>

        <StatusBadge state={supplier.state} />
      </View>

      {/* Grid de Datos del Proveedor */}
      <View style={styles.fieldsGrid}>
        <View style={styles.fieldItem}>
          <Text style={styles.fieldLabel}>Teléfono</Text>
          <Text style={styles.fieldValue}>{displayValue(supplier.phone)}</Text>
        </View>

        <View style={styles.fieldItem}>
          <Text style={styles.fieldLabel}>Ubigeo</Text>
          <Text style={styles.fieldValue}>{displayValue(supplier.ubigeoCode)}</Text>
        </View>

        <View style={[styles.fieldItem, { width: '100%' }]}>
          <Text style={styles.fieldLabel}>Correo</Text>
          <Text style={styles.fieldValue}>{displayValue(supplier.email)}</Text>
        </View>

        <View style={[styles.fieldItem, { width: '100%' }]}>
          <Text style={styles.fieldLabel}>Dirección</Text>
          <Text style={styles.fieldValue}>{displayValue(supplier.address)}</Text>
        </View>
      </View>

      {/* Barra de Funcionalidades Nativas y Operaciones */}
      <View style={styles.actionsBar}>
        {/* Acciones de Contacto Nativo */}
        <View style={styles.nativeActionsGroup}>
          <Pressable
            style={[styles.actionPill, !supplier.phone && styles.actionPillDisabled]}
            onPress={handleCall}
            disabled={!supplier.phone}
            accessibilityLabel="Llamar al proveedor"
          >
            <Ionicons name="call" size={14} color="#0F3D2E" />
            <Text style={styles.actionPillText}>Llamar</Text>
          </Pressable>

          <Pressable
            style={[styles.actionPill, styles.whatsappPill, !supplier.phone && styles.actionPillDisabled]}
            onPress={handleWhatsApp}
            disabled={!supplier.phone}
            accessibilityLabel="WhatsApp al proveedor"
          >
            <Ionicons name="logo-whatsapp" size={14} color="#15803D" />
            <Text style={[styles.actionPillText, { color: '#15803D' }]}>WhatsApp</Text>
          </Pressable>

          <Pressable
            style={[styles.actionPill, !supplier.email && styles.actionPillDisabled]}
            onPress={handleEmail}
            disabled={!supplier.email}
            accessibilityLabel="Enviar correo"
          >
            <Ionicons name="mail-outline" size={14} color="#0F3D2E" />
            <Text style={styles.actionPillText}>Email</Text>
          </Pressable>
        </View>

        {/* Acciones de Auditoría y CRUD */}
        <View style={styles.crudActionsGroup}>
          <Pressable
            style={styles.iconActionBtn}
            onPress={() => onAuditReminder(supplier)}
            accessibilityLabel="Programar recordatorio de auditoría"
          >
            <Ionicons name="notifications-outline" size={18} color="#D97706" />
          </Pressable>

          <Pressable
            style={styles.iconActionBtn}
            onPress={() => onEdit(supplier)}
            accessibilityLabel="Editar proveedor"
          >
            <Ionicons name="create-outline" size={18} color={Theme.colors.primaryDark} />
          </Pressable>

          {isActive ? (
            <Pressable
              style={styles.iconActionBtn}
              onPress={confirmDelete}
              accessibilityLabel="Inactivar proveedor"
            >
              <Ionicons name="trash-outline" size={18} color={Theme.colors.danger} />
            </Pressable>
          ) : (
            <Pressable
              style={styles.iconActionBtn}
              onPress={confirmRestore}
              accessibilityLabel="Restaurar proveedor"
            >
              <Ionicons name="refresh-outline" size={18} color={Theme.colors.primary} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
    gap: 14,
    ...Theme.shadow,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    backgroundColor: Theme.colors.primarySoft,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  iconCircle: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  commercialName: {
    fontSize: 15,
    fontWeight: '800',
    color: Theme.colors.text,
  },
  rucBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rucText: {
    fontSize: 12,
    color: Theme.colors.muted,
    fontWeight: '600',
  },
  fieldsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: '#FAF9F6',
    padding: 12,
    borderRadius: Theme.radius.md,
  },
  fieldItem: {
    width: '47%',
    gap: 2,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Theme.colors.muted,
    textTransform: 'uppercase',
  },
  fieldValue: {
    fontSize: 12,
    color: Theme.colors.text,
    fontWeight: '500',
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0EFEA',
    flexWrap: 'wrap',
    gap: 8,
  },
  nativeActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Theme.colors.primarySoft,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: Theme.radius.full,
  },
  whatsappPill: {
    backgroundColor: '#DCFCE7',
  },
  actionPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F3D2E',
  },
  actionPillDisabled: {
    opacity: 0.4,
  },
  crudActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 'auto',
  },
  iconActionBtn: {
    padding: 4,
  },
});

