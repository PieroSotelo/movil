import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Theme } from '../../constants/theme';
import type { Supplier } from '@/types';
import { NativeDeviceService } from '../../services/native-device.service';
import { NotificationService } from '../../services/notification.service';

interface SupplierAuditModalProps {
  visible: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onScheduled: (message: string) => void;
}

const PRESET_OPTIONS = [
  { label: 'En 10 segundos (Demostración)', seconds: 10, icon: 'flash-outline' as const },
  { label: 'En 1 minuto', seconds: 60, icon: 'time-outline' as const },
  { label: 'En 1 hora', seconds: 3600, icon: 'hourglass-outline' as const },
  { label: 'En 24 horas (Mañana)', seconds: 86400, icon: 'today-outline' as const },
  { label: 'En 7 días (Próxima semana)', seconds: 604800, icon: 'calendar-outline' as const },
];

export default function SupplierAuditModal({
  visible,
  supplier,
  onClose,
  onScheduled,
}: SupplierAuditModalProps) {
  const [selectedSeconds, setSelectedSeconds] = useState<number>(10);
  const [note, setNote] = useState<string>('');
  const [scheduling, setScheduling] = useState(false);

  if (!supplier) return null;

  const handleSchedule = async () => {
    setScheduling(true);
    try {
      if (Platform.OS !== 'web') {
        await NativeDeviceService.triggerHaptic('medium');
      }
      const id = await NotificationService.scheduleSupplierAuditReminder(
        supplier.commercialName,
        supplier.ruc,
        selectedSeconds,
        note.trim() || undefined
      );

      if (id) {
        await NativeDeviceService.triggerHaptic('success');
        const option = PRESET_OPTIONS.find((o) => o.seconds === selectedSeconds);
        onScheduled(
          `Recordatorio de auditoría programado para ${supplier.commercialName} (${option?.label ?? ''})${Platform.OS === 'web' ? '. Mantén esta pestaña abierta para que el navegador lo envíe.' : '.'}`,
        );
        onClose();
        setNote('');
      } else {
        await NativeDeviceService.triggerHaptic('error');
        onScheduled('No se pudo programar el recordatorio. Revisa los permisos de notificaciones.');
      }
    } catch (error) {
      await NativeDeviceService.triggerHaptic('error');
      onScheduled(
        error instanceof Error
          ? `No se pudo programar el recordatorio: ${error.message}`
          : 'No se pudo programar el recordatorio nativo.',
      );
    } finally {
      setScheduling(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="notifications-outline" size={20} color={Theme.colors.primaryDark} />
              </View>
              <View>
                <Text style={styles.title}>Auditoría de Proveedor</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {supplier.commercialName} (RUC: {supplier.ruc})
                </Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
              <Ionicons name="close" size={22} color={Theme.colors.muted} />
            </Pressable>
          </View>

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.sectionLabel}>¿Cuándo deseas recibir el recordatorio?</Text>
            <View style={styles.optionsList}>
              {PRESET_OPTIONS.map((opt) => {
                const isSelected = selectedSeconds === opt.seconds;
                return (
                  <Pressable
                    key={opt.seconds}
                    style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                    onPress={() => {
                      NativeDeviceService.triggerHaptic('light');
                      setSelectedSeconds(opt.seconds);
                    }}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={isSelected ? Theme.colors.primaryDark : Theme.colors.muted}
                    />
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={Theme.colors.primaryDark}
                        style={styles.checkIcon}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Nota o motivo de revisión (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Validar vigencia de ficha RUC y certificado SENASA"
              placeholderTextColor="#9AA7A0"
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={2}
            />
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.cancelButton} onPress={onClose} disabled={scheduling}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[styles.confirmButton, scheduling && styles.buttonDisabled]}
              onPress={handleSchedule}
              disabled={scheduling}
            >
              {scheduling ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="alarm-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.confirmText}>Programar Alerta</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 61, 46, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modal: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    overflow: 'hidden',
    ...Theme.shadow,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEAE5',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Theme.colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.muted,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    padding: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.muted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  optionsList: {
    gap: 8,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: '#DFE5E2',
    backgroundColor: '#FAF9F6',
    gap: 12,
  },
  optionCardSelected: {
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.primarySoft,
  },
  optionText: {
    fontSize: 13,
    color: Theme.colors.text,
    fontWeight: '500',
    flex: 1,
  },
  optionTextSelected: {
    color: Theme.colors.primaryDark,
    fontWeight: '700',
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DFE5E2',
    borderRadius: Theme.radius.md,
    backgroundColor: '#FAF9F6',
    padding: 12,
    fontSize: 13,
    color: Theme.colors.text,
    minHeight: 65,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EBEAE5',
    backgroundColor: '#FAF9F6',
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.muted,
  },
  confirmButton: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
