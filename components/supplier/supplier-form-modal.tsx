import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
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
import type { Supplier, SupplierInput } from '@/types';
import { NativeDeviceService } from '../../services/native-device.service';
import { SupplierDraft, SupplierLocalService } from '../../services/supplier-local.service';
import { FormErrors, validateSupplier } from '../../utils/form-validation';
import { showMessage } from '@/utils/feedback';

interface SupplierFormModalProps {
  visible: boolean;
  editing: Supplier | null;
  initialPhotoUri?: string | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: SupplierInput, photoUri: string | null) => void;
}

export default function SupplierFormModal({
  visible,
  editing,
  initialPhotoUri,
  loading = false,
  onClose,
  onSubmit,
}: SupplierFormModalProps) {
  const [commercialName, setCommercialName] = useState('');
  const [ruc, setRuc] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [ubigeoCode, setUbigeoCode] = useState('');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [savedDraft, setSavedDraft] = useState<SupplierDraft | null>(null);
  const [draftNoticeVisible, setDraftNoticeVisible] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Evitar auto-guardado mientras se inicializa
  const isInitialized = useRef(false);

  const resetFields = useCallback(() => {
    setCommercialName('');
    setRuc('');
    setPhone('');
    setEmail('');
    setUbigeoCode('');
    setAddress('');
    setPhotoUri(null);
    setErrors({});
  }, []);

  useEffect(() => {
    if (visible) {
      if (editing) {
        // Sanitizar puntos en el nombre (el backend Spring Boot prohíbe puntos con ^[\p{L}\s-]+$)
        const cleanName = (editing.commercialName || '').replace(/\./g, '');
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCommercialName(cleanName);
        setRuc(editing.ruc || '');
        setPhone(editing.phone || '');
        setEmail(editing.email || '');
        setUbigeoCode(editing.ubigeoCode || '');
        setAddress(editing.address || '');
        setPhotoUri(initialPhotoUri || null);
        setErrors({});
        setDraftNoticeVisible(false);
        isInitialized.current = true;
      } else {
        // Modo creación: verificar si existe un borrador guardado en AsyncStorage
        void SupplierLocalService.getSupplierDraft()
          .then((draft) => {
            if (draft && !draft.isEditing) {
              setSavedDraft(draft);
              setDraftNoticeVisible(true);
            }
          })
          .catch((error: unknown) => {
            setDraftError(error instanceof Error ? error.message : 'No se pudo leer el borrador local.');
          });
        resetFields();
        isInitialized.current = true;
      }
    } else {
      isInitialized.current = false;
      setDraftNoticeVisible(false);
    }
  }, [visible, editing, initialPhotoUri, resetFields]);

  // Guardado automático del borrador en AsyncStorage cuando cambian los valores
  useEffect(() => {
    if (!visible || !isInitialized.current || editing) return;

    // Solo guardar si hay al menos un campo con datos
    if (commercialName || ruc || phone || email || ubigeoCode || address || photoUri) {
      const timer = setTimeout(() => {
        void SupplierLocalService.saveSupplierDraft({
          commercialName,
          ruc,
          phone,
          email,
          ubigeoCode,
          address,
          photoUri,
          isEditing: false,
        })
          .then(() => setDraftError(null))
          .catch((error: unknown) => {
            setDraftError(error instanceof Error ? error.message : 'No se pudo guardar el borrador local.');
          });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [commercialName, ruc, phone, email, ubigeoCode, address, photoUri, visible, editing]);

  const handleRestoreDraft = async () => {
    if (!savedDraft) return;
    await NativeDeviceService.triggerHaptic('medium');
    setCommercialName(savedDraft.commercialName || '');
    setRuc(savedDraft.ruc || '');
    setPhone(savedDraft.phone || '');
    setEmail(savedDraft.email || '');
    setUbigeoCode(savedDraft.ubigeoCode || '');
    setAddress(savedDraft.address || '');
    setPhotoUri(savedDraft.photoUri || null);
    setDraftNoticeVisible(false);
  };

  const handleDiscardDraft = async () => {
    await NativeDeviceService.triggerHaptic('light');
    try {
      await SupplierLocalService.clearSupplierDraft();
      setSavedDraft(null);
      setDraftNoticeVisible(false);
      setDraftError(null);
    } catch (error: unknown) {
      setDraftError(error instanceof Error ? error.message : 'No se pudo descartar el borrador local.');
    }
  };

  /**
   * Toma foto usando la cámara nativa del dispositivo
   */
  const handleTakePhoto = async () => {
    await NativeDeviceService.triggerHaptic('light');
    try {
      const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        await NativeDeviceService.triggerHaptic('error');
        showMessage(
          'Permiso de cámara requerido',
          canAskAgain
            ? 'Para fotografiar la ficha RUC o fachada del proveedor, permite el acceso a la cámara.'
            : 'El permiso de cámara fue denegado. Puedes habilitarlo desde la configuración de tu dispositivo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await NativeDeviceService.triggerHaptic('success');
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error: unknown) {
      await NativeDeviceService.triggerHaptic('error');
      showMessage('Error', error instanceof Error ? error.message : 'No se pudo abrir la cámara.');
    }
  };

  /**
   * Selecciona una imagen de la galería de fotos del dispositivo
   */
  const handlePickFromGallery = async () => {
    await NativeDeviceService.triggerHaptic('light');
    try {
      const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        await NativeDeviceService.triggerHaptic('error');
        showMessage(
          'Permiso de galería requerido',
          canAskAgain
            ? 'Para adjuntar documentos o logos del proveedor, concede permiso de acceso a la galería.'
            : 'El permiso de galería está bloqueado. Habilítalo en la configuración del dispositivo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await NativeDeviceService.triggerHaptic('success');
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error: unknown) {
      await NativeDeviceService.triggerHaptic('error');
      showMessage('Error', error instanceof Error ? error.message : 'No se pudo acceder a la galería de fotos.');
    }
  };

  const handleRemovePhoto = async () => {
    await NativeDeviceService.triggerHaptic('light');
    setPhotoUri(null);
  };

  const handleSubmit = async () => {
    const cleanName = commercialName.replace(/\./g, '').trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanUbigeo = ubigeoCode.trim();
    const cleanRuc = ruc.trim();
    const cleanAddress = address.trim();

    const rawValues = {
      commercialName: cleanName,
      ruc: cleanRuc,
      phone: cleanPhone,
      email: cleanEmail,
      ubigeoCode: cleanUbigeo,
      address: cleanAddress,
    };

    const validationErrors = validateSupplier(rawValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      await NativeDeviceService.triggerHaptic('error');
      return;
    }

    await NativeDeviceService.triggerHaptic('medium');
    const payload: SupplierInput = {
      commercialName: cleanName,
      ruc: cleanRuc,
      phone: cleanPhone,
      email: cleanEmail,
      ubigeoCode: cleanUbigeo,
      address: cleanAddress,
    };

    onSubmit(payload, photoUri);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>{editing ? 'Editar Proveedor' : 'Nuevo Proveedor Agrícola'}</Text>
              <Text style={styles.subtitle}>
                {editing ? 'Actualiza los datos del proveedor homologado' : 'Registra un distribuidor o contacto de insumos'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
              <Ionicons name="close" size={24} color={Theme.colors.muted} />
            </Pressable>
          </View>

          {/* Banner de Borrador Inteligente */}
          {draftError ? (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorText}>
              No se pudo acceder al borrador local: {draftError}
            </Text>
          ) : null}
          {draftNoticeVisible && savedDraft && (
            <View style={styles.draftBanner}>
              <View style={styles.draftBannerContent}>
                <Ionicons name="document-text-outline" size={20} color="#92400E" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.draftBannerTitle}>Borrador no guardado disponible</Text>
                  <Text style={styles.draftBannerSub}>
                    Existe información previa de &quot;{savedDraft.commercialName || 'Proveedor'}&quot;.
                  </Text>
                </View>
              </View>
              <View style={styles.draftBannerActions}>
                <Pressable style={styles.draftRestoreBtn} onPress={handleRestoreDraft}>
                  <Text style={styles.draftRestoreText}>Recuperar</Text>
                </Pressable>
                <Pressable style={styles.draftDiscardBtn} onPress={handleDiscardDraft}>
                  <Text style={styles.draftDiscardText}>Descartar</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Formulario */}
          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} keyboardShouldPersistTaps="handled">
            {/* Sección Multimedia / Documental */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Ficha RUC / Fachada / Logo</Text>
              <Text style={styles.sectionSubtitle}>
                Captura una evidencia visual del proveedor para consulta en campo
              </Text>

              {photoUri ? (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: photoUri }} style={styles.photoPreview} resizeMode="cover" />
                  <Pressable style={styles.removePhotoButton} onPress={handleRemovePhoto}>
                    <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.removePhotoText}>Quitar foto</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.photoActionsRow}>
                  <Pressable style={styles.photoPickerBtn} onPress={handleTakePhoto}>
                    <View style={styles.photoIconCircle}>
                      <Ionicons name="camera-outline" size={20} color={Theme.colors.primaryDark} />
                    </View>
                    <Text style={styles.photoPickerLabel}>Tomar foto</Text>
                  </Pressable>

                  <Pressable style={styles.photoPickerBtn} onPress={handlePickFromGallery}>
                    <View style={styles.photoIconCircle}>
                      <Ionicons name="images-outline" size={20} color={Theme.colors.primaryDark} />
                    </View>
                    <Text style={styles.photoPickerLabel}>Elegir de galería</Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* Campos de texto */}
            <View style={styles.fieldsContainer}>
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Nombre comercial *</Text>
                  <Text style={styles.helperText}>(sin puntos, ej: EIRL o SAC)</Text>
                </View>
                <TextInput
                  style={[styles.input, errors.commercialName && styles.inputError]}
                  placeholder="Ej: Agroquimica del Valle SAC"
                  placeholderTextColor="#9AA7A0"
                  value={commercialName}
                  onChangeText={(val) => {
                    const clean = val.replace(/\./g, '');
                    setCommercialName(clean);
                    if (errors.commercialName) setErrors((prev) => ({ ...prev, commercialName: '' }));
                  }}
                />
                {errors.commercialName ? <Text style={styles.errorText}>{errors.commercialName}</Text> : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>RUC (11 dígitos) *</Text>
                <TextInput
                  style={[styles.input, errors.ruc && styles.inputError]}
                  placeholder="20123456789"
                  placeholderTextColor="#9AA7A0"
                  keyboardType="numeric"
                  maxLength={11}
                  value={ruc}
                  onChangeText={(val) => {
                    setRuc(val);
                    if (errors.ruc) setErrors((prev) => ({ ...prev, ruc: '' }));
                  }}
                />
                {errors.ruc ? <Text style={styles.errorText}>{errors.ruc}</Text> : null}
              </View>

              <View style={styles.rowFields}>
                <View style={[styles.fieldGroup, styles.rowField]}>
                  <Text style={styles.label}>Teléfono (9 dígitos) *</Text>
                  <TextInput
                    style={[styles.input, errors.phone && styles.inputError]}
                    placeholder="987654321"
                    placeholderTextColor="#9AA7A0"
                    keyboardType="phone-pad"
                    maxLength={9}
                    value={phone}
                    onChangeText={(val) => {
                      setPhone(val);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                  />
                  {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
                </View>

                <View style={[styles.fieldGroup, styles.rowField]}>
                  <Text style={styles.label}>Código Ubigeo (6 dígitos) *</Text>
                  <TextInput
                    style={[styles.input, errors.ubigeoCode && styles.inputError]}
                    placeholder="150101"
                    placeholderTextColor="#9AA7A0"
                    keyboardType="numeric"
                    maxLength={6}
                    value={ubigeoCode}
                    onChangeText={(val) => {
                      setUbigeoCode(val);
                      if (errors.ubigeoCode) setErrors((prev) => ({ ...prev, ubigeoCode: '' }));
                    }}
                  />
                  {errors.ubigeoCode ? <Text style={styles.errorText}>{errors.ubigeoCode}</Text> : null}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Correo electrónico *</Text>
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  placeholder="ventas@agroquimica.com"
                  placeholderTextColor="#9AA7A0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                />
                {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Dirección fiscal o almacén *</Text>
                <TextInput
                  style={[styles.input, errors.address && styles.inputError]}
                  placeholder="Carretera Panamericana Sur Km 140"
                  placeholderTextColor="#9AA7A0"
                  value={address}
                  onChangeText={(val) => {
                    setAddress(val);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                  }}
                />
                {errors.address ? <Text style={styles.errorText}>{errors.address}</Text> : null}
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Pressable style={styles.cancelBtn} onPress={onClose} disabled={loading}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[styles.submitBtn, loading && styles.btnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <View style={styles.submitBtnRow}>
                  <Ionicons name="checkmark-sharp" size={18} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>{editing ? 'Guardar Cambios' : 'Registrar Proveedor'}</Text>
                </View>
              )}
            </Pressable>
          </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoiding: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 61, 46, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modal: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    width: '100%',
    maxWidth: 520,
    maxHeight: '92%',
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
  headerTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: Theme.colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.muted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  draftBanner: {
    backgroundColor: '#FFFBEB',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  draftBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  draftBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  draftBannerSub: {
    fontSize: 11,
    color: '#B45309',
  },
  draftBannerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  draftRestoreBtn: {
    backgroundColor: '#D97706',
    borderRadius: Theme.radius.sm,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  draftRestoreText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  draftDiscardBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  draftDiscardText: {
    color: '#78350F',
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: 20,
  },
  bodyContent: {
    paddingVertical: 16,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#FAF9F6',
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: '#DFE5E2',
    padding: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: Theme.colors.muted,
    marginTop: 2,
    marginBottom: 12,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoPickerBtn: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: '#C7D4CD',
    borderStyle: 'dashed',
    borderRadius: Theme.radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 6,
  },
  photoIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.colors.primaryDark,
  },
  previewContainer: {
    alignItems: 'center',
    gap: 8,
  },
  photoPreview: {
    width: '100%',
    height: 160,
    borderRadius: Theme.radius.md,
    backgroundColor: '#EBEAE5',
  },
  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Theme.radius.sm,
    marginTop: 4,
  },
  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  fieldsContainer: {
    gap: 14,
  },
  rowFields: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  rowField: {
    flex: 1,
    minWidth: 200,
  },
  fieldGroup: {
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helperText: {
    fontSize: 11,
    color: Theme.colors.muted,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FAF9F6',
    borderWidth: 1,
    borderColor: '#DFE5E2',
    borderRadius: Theme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 13,
    color: Theme.colors.text,
    outlineWidth: 0,
  },
  inputError: {
    borderColor: Theme.colors.danger,
    backgroundColor: '#FDF2F2',
  },
  errorText: {
    fontSize: 11,
    color: Theme.colors.danger,
    fontWeight: '500',
    marginTop: 2,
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
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.muted,
  },
  submitBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  submitBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
