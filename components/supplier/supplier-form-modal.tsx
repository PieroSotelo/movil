import Ionicons from '@expo/vector-icons/Ionicons';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { THEME } from '../../constants/theme';
import { type SupplierDraft, useSupplierDraft } from '../../hooks/use-supplier-draft';
import type { Supplier, SupplierInput } from '@/types';
import { FormErrors, validateSupplier } from '../../utils/form-validation';
import { showMessage } from '@/utils/feedback';
import { pickImage as pickImageFromDevice } from '@/services/image-picker.service';

interface SupplierFormModalProps {
  visible: boolean;
  editing: Supplier | null;
  initialPhotoUri?: string | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: SupplierInput, photoUri: string | null) => void | Promise<void>;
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
  const [selectingMedia, setSelectingMedia] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [savedDraft, setSavedDraft] = useState<SupplierDraft | null>(null);
  const [draftNoticeVisible, setDraftNoticeVisible] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  const { triggerHaptic, loadDraft, saveDraft, clearDraft } = useSupplierDraft();
  const isInitialized = useRef(false);
  const mediaSelectionInProgress = useRef(false);
  const submitInProgress = useRef(false);
  const isBusy = Boolean(loading) || submitting;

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
        void loadDraft()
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
  }, [visible, editing, initialPhotoUri, resetFields, loadDraft]);

  useEffect(() => {
    if (!visible || !isInitialized.current || editing) return;

    if (commercialName || ruc || phone || email || ubigeoCode || address || photoUri) {
      const timer = setTimeout(() => {
        void saveDraft({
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
  }, [commercialName, ruc, phone, email, ubigeoCode, address, photoUri, visible, editing, saveDraft]);

  const handleRestoreDraft = async () => {
    if (!savedDraft) return;
    await triggerHaptic('medium');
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
    await triggerHaptic('light');
    try {
      await clearDraft();
      setSavedDraft(null);
      setDraftNoticeVisible(false);
      setDraftError(null);
    } catch (error: unknown) {
      setDraftError(error instanceof Error ? error.message : 'No se pudo descartar el borrador local.');
    }
  };

  const handleTakePhoto = async () => {
    if (mediaSelectionInProgress.current || loading) return;
    mediaSelectionInProgress.current = true;
    setSelectingMedia(true);
    try {
      await triggerHaptic('light');
      const uri = await pickImageFromDevice('camera', 'fotografiar la ficha RUC o fachada del proveedor', {
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });
      if (uri) {
        await triggerHaptic('success');
        setPhotoUri(uri);
      }
    } catch (error: unknown) {
      await triggerHaptic('error');
      showMessage('Error', error instanceof Error ? error.message : 'No se pudo abrir la cámara.');
    } finally {
      mediaSelectionInProgress.current = false;
      setSelectingMedia(false);
    }
  };

  const handlePickFromGallery = async () => {
    if (mediaSelectionInProgress.current || loading) return;
    mediaSelectionInProgress.current = true;
    setSelectingMedia(true);
    try {
      await triggerHaptic('light');
      const uri = await pickImageFromDevice('library', 'adjuntar documentos o logos del proveedor', {
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });
      if (uri) {
        await triggerHaptic('success');
        setPhotoUri(uri);
      }
    } catch (error: unknown) {
      await triggerHaptic('error');
      showMessage('Error', error instanceof Error ? error.message : 'No se pudo acceder a la galería de fotos.');
    } finally {
      mediaSelectionInProgress.current = false;
      setSelectingMedia(false);
    }
  };

  const handleRemovePhoto = async () => {
    await triggerHaptic('light');
    setPhotoUri(null);
  };

  const handleSubmit = async () => {
    if (isBusy || submitInProgress.current) return;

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
      await triggerHaptic('error');
      return;
    }

    submitInProgress.current = true;
    setSubmitting(true);
    try {
      await triggerHaptic('medium');
      const payload: SupplierInput = {
        commercialName: cleanName,
        ruc: cleanRuc,
        phone: cleanPhone,
        email: cleanEmail,
        ubigeoCode: cleanUbigeo,
        address: cleanAddress,
      };

      await onSubmit(payload, photoUri);
    } finally {
      submitInProgress.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isBusy && !selectingMedia) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView edges={['top', 'bottom']} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <View style={styles.headerTextContainer}>
                <Text style={styles.title}>{editing ? 'Editar Proveedor' : 'Nuevo Proveedor Agrícola'}</Text>
                <Text style={styles.subtitle}>
                  {editing ? 'Actualiza los datos del proveedor homologado' : 'Registra un distribuidor o contacto de insumos'}
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                style={styles.closeBtn}
                hitSlop={10}
                disabled={loading || selectingMedia}
                accessibilityRole="button"
                accessibilityLabel="Cerrar formulario de proveedor"
                accessibilityState={{ disabled: loading || selectingMedia }}
              >
                <Ionicons name="close" size={24} color={THEME.colors.muted} />
              </Pressable>
            </View>

            {draftError ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorText}>
                ⚠ No se pudo acceder al borrador local: {draftError}
              </Text>
            ) : null}
            {draftNoticeVisible && savedDraft && (
              <View style={styles.draftBanner}>
                <View style={styles.draftBannerContent}>
                  <Ionicons name="document-text-outline" size={20} color={colors.warningText} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.draftBannerTitle}>Borrador no guardado disponible</Text>
                    <Text style={styles.draftBannerSub}>
                      Existe información previa de &quot;{savedDraft.commercialName || 'Proveedor'}&quot;.
                    </Text>
                  </View>
                </View>
                <View style={styles.draftBannerActions}>
                  <Pressable
                    style={styles.draftRestoreBtn}
                    onPress={handleRestoreDraft}
                    accessibilityRole="button"
                    accessibilityLabel="Recuperar borrador de proveedor"
                  >
                    <Text style={styles.draftRestoreText}>Recuperar</Text>
                  </Pressable>
                  <Pressable
                    style={styles.draftDiscardBtn}
                    onPress={handleDiscardDraft}
                    accessibilityRole="button"
                    accessibilityLabel="Descartar borrador de proveedor"
                  >
                    <Text style={styles.draftDiscardText}>Descartar</Text>
                  </Pressable>
                </View>
              </View>
            )}

            <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} keyboardShouldPersistTaps="handled">
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Ficha RUC / Fachada / Logo</Text>
                <Text style={styles.sectionSubtitle}>
                  Captura una evidencia visual del proveedor para consulta en campo
                </Text>

                {photoUri ? (
                  <View style={styles.previewContainer}>
                    <Image source={{ uri: photoUri }} style={styles.photoPreview} resizeMode="cover" />
                    <Pressable
                      style={styles.removePhotoButton}
                      onPress={handleRemovePhoto}
                      disabled={loading || selectingMedia}
                      accessibilityRole="button"
                      accessibilityLabel="Quitar foto del proveedor"
                      accessibilityHint="Elimina la foto seleccionada del formulario."
                      accessibilityState={{ disabled: loading || selectingMedia }}
                    >
                      <Ionicons name="trash-outline" size={16} color={colors.textOnDark} />
                      <Text style={styles.removePhotoText}>Quitar foto</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.photoActionsRow}>
                    <Pressable
                      style={styles.photoPickerBtn}
                      onPress={handleTakePhoto}
                      disabled={selectingMedia || loading}
                      accessibilityRole="button"
                      accessibilityLabel="Tomar foto con cámara"
                      accessibilityHint="Solicita permiso y abre la cámara del dispositivo."
                      accessibilityState={{ disabled: selectingMedia || loading, busy: selectingMedia }}
                    >
                      <View style={styles.photoIconCircle}>
                        <Ionicons name="camera-outline" size={20} color={THEME.colors.primaryDark} />
                      </View>
                      <Text style={styles.photoPickerLabel}>Tomar foto</Text>
                    </Pressable>

                    <Pressable
                      style={styles.photoPickerBtn}
                      onPress={handlePickFromGallery}
                      disabled={selectingMedia || loading}
                      accessibilityRole="button"
                      accessibilityLabel="Elegir foto de galería"
                      accessibilityHint="Solicita permiso y abre la galería de imágenes."
                      accessibilityState={{ disabled: selectingMedia || loading, busy: selectingMedia }}
                    >
                      <View style={styles.photoIconCircle}>
                        <Ionicons name="images-outline" size={20} color={THEME.colors.primaryDark} />
                      </View>
                      <Text style={styles.photoPickerLabel}>Elegir de galería</Text>
                    </Pressable>
                  </View>
                )}
              </View>

              <View style={styles.fieldsContainer}>
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text nativeID="supplier-commercialName-label" style={styles.label}>
                      Nombre comercial *
                    </Text>
                    <Text style={styles.helperText}>(sin puntos, ej: EIRL o SAC)</Text>
                  </View>
                  <TextInput
                    style={[styles.input, errors.commercialName && styles.inputError]}
                    placeholder="Ej: Agroquimica del Valle SAC"
                    placeholderTextColor={colors.textPlaceholder}
                    accessibilityLabel="Nombre comercial"
                    accessibilityRole="none"
                    accessibilityLabelledBy={
                      errors.commercialName
                        ? ['supplier-commercialName-label', 'supplier-commercialName-error']
                        : 'supplier-commercialName-label'
                    }
                    accessibilityHint={errors.commercialName ? `Error: ${errors.commercialName}` : undefined}
                    value={commercialName}
                    onChangeText={(val) => {
                      const clean = val.replace(/\./g, '');
                      setCommercialName(clean);
                      if (errors.commercialName) setErrors((prev) => ({ ...prev, commercialName: '' }));
                    }}
                  />
                  {errors.commercialName ? (
                    <Text
                      nativeID="supplier-commercialName-error"
                      accessibilityRole="alert"
                      accessibilityLiveRegion="polite"
                      style={styles.errorText}
                    >
                      ⚠ {errors.commercialName}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <Text nativeID="supplier-ruc-label" style={styles.label}>RUC (11 dígitos) *</Text>
                  <TextInput
                    style={[styles.input, errors.ruc && styles.inputError]}
                    placeholder="20123456789"
                    placeholderTextColor={colors.textPlaceholder}
                    accessibilityLabel="RUC de 11 dígitos"
                    accessibilityRole="none"
                    accessibilityLabelledBy={
                      errors.ruc ? ['supplier-ruc-label', 'supplier-ruc-error'] : 'supplier-ruc-label'
                    }
                    accessibilityHint={errors.ruc ? `Error: ${errors.ruc}` : undefined}
                    keyboardType="numeric"
                    maxLength={11}
                    value={ruc}
                    onChangeText={(val) => {
                      setRuc(val);
                      if (errors.ruc) setErrors((prev) => ({ ...prev, ruc: '' }));
                    }}
                  />
                  {errors.ruc ? (
                    <Text
                      nativeID="supplier-ruc-error"
                      accessibilityRole="alert"
                      accessibilityLiveRegion="polite"
                      style={styles.errorText}
                    >
                      ⚠ {errors.ruc}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.rowFields}>
                  <View style={[styles.fieldGroup, styles.rowField]}>
                    <Text nativeID="supplier-phone-label" style={styles.label}>Teléfono (9 dígitos) *</Text>
                    <TextInput
                      style={[styles.input, errors.phone && styles.inputError]}
                      placeholder="987654321"
                      placeholderTextColor={colors.textPlaceholder}
                      accessibilityLabel="Teléfono de 9 dígitos"
                      accessibilityRole="none"
                      accessibilityLabelledBy={
                        errors.phone ? ['supplier-phone-label', 'supplier-phone-error'] : 'supplier-phone-label'
                      }
                      accessibilityHint={errors.phone ? `Error: ${errors.phone}` : undefined}
                      keyboardType="phone-pad"
                      maxLength={9}
                      value={phone}
                      onChangeText={(val) => {
                        setPhone(val);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                    />
                    {errors.phone ? (
                      <Text
                        nativeID="supplier-phone-error"
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                        style={styles.errorText}
                      >
                        ⚠ {errors.phone}
                      </Text>
                    ) : null}
                  </View>

                  <View style={[styles.fieldGroup, styles.rowField]}>
                    <Text nativeID="supplier-ubigeo-label" style={styles.label}>Código Ubigeo (6 dígitos) *</Text>
                    <TextInput
                      style={[styles.input, errors.ubigeoCode && styles.inputError]}
                      placeholder="150101"
                      placeholderTextColor={colors.textPlaceholder}
                      accessibilityLabel="Código Ubigeo de 6 dígitos"
                      accessibilityRole="none"
                      accessibilityLabelledBy={
                        errors.ubigeoCode
                          ? ['supplier-ubigeo-label', 'supplier-ubigeo-error']
                          : 'supplier-ubigeo-label'
                      }
                      accessibilityHint={errors.ubigeoCode ? `Error: ${errors.ubigeoCode}` : undefined}
                      keyboardType="numeric"
                      maxLength={6}
                      value={ubigeoCode}
                      onChangeText={(val) => {
                        setUbigeoCode(val);
                        if (errors.ubigeoCode) setErrors((prev) => ({ ...prev, ubigeoCode: '' }));
                      }}
                    />
                    {errors.ubigeoCode ? (
                      <Text
                        nativeID="supplier-ubigeo-error"
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                        style={styles.errorText}
                      >
                        ⚠ {errors.ubigeoCode}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text nativeID="supplier-email-label" style={styles.label}>Correo electrónico *</Text>
                  <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    placeholder="ventas@agroquimica.com"
                    placeholderTextColor={colors.textPlaceholder}
                    accessibilityLabel="Correo electrónico del proveedor"
                    accessibilityRole="none"
                    accessibilityLabelledBy={
                      errors.email ? ['supplier-email-label', 'supplier-email-error'] : 'supplier-email-label'
                    }
                    accessibilityHint={errors.email ? `Error: ${errors.email}` : undefined}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                  />
                  {errors.email ? (
                    <Text
                      nativeID="supplier-email-error"
                      accessibilityRole="alert"
                      accessibilityLiveRegion="polite"
                      style={styles.errorText}
                    >
                      ⚠ {errors.email}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <Text nativeID="supplier-address-label" style={styles.label}>Dirección fiscal o almacén *</Text>
                  <TextInput
                    style={[styles.input, errors.address && styles.inputError]}
                    placeholder="Carretera Panamericana Sur Km 140"
                    placeholderTextColor={colors.textPlaceholder}
                    accessibilityLabel="Dirección fiscal o almacén"
                    accessibilityRole="none"
                    accessibilityLabelledBy={
                      errors.address
                        ? ['supplier-address-label', 'supplier-address-error']
                        : 'supplier-address-label'
                    }
                    accessibilityHint={errors.address ? `Error: ${errors.address}` : undefined}
                    value={address}
                    onChangeText={(val) => {
                      setAddress(val);
                      if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                    }}
                  />
                  {errors.address ? (
                    <Text
                      nativeID="supplier-address-error"
                      accessibilityRole="alert"
                      accessibilityLiveRegion="polite"
                      style={styles.errorText}
                    >
                      ⚠ {errors.address}
                    </Text>
                  ) : null}
                </View>
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <Pressable
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
                accessibilityState={{ disabled: isBusy }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.submitBtn, isBusy && styles.btnDisabled]}
                onPress={() => void handleSubmit()}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel={editing ? 'Guardar Cambios' : 'Registrar Proveedor'}
                accessibilityState={{ disabled: isBusy, busy: isBusy }}
              >
                {isBusy ? (
                  <ActivityIndicator color={colors.textOnDark} size="small" />
                ) : (
                  <View style={styles.submitBtnRow}>
                    <Ionicons name="checkmark-sharp" size={18} color={colors.textOnDark} />
                    <Text style={styles.submitBtnText}>{editing ? 'Guardar Cambios' : 'Registrar Proveedor'}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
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
    backgroundColor: colors.modalOverlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  modal: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.lg,
    width: '100%',
    maxWidth: 520,
    maxHeight: '92%',
    overflow: 'hidden',
    ...THEME.shadow,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderWarm,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: THEME.colors.muted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  draftBanner: {
    backgroundColor: colors.warningSoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.warningBorder,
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
    color: colors.warningText,
  },
  draftBannerSub: {
    fontSize: 11,
    color: colors.warningTextMuted,
  },
  draftBannerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  draftRestoreBtn: {
    backgroundColor: colors.warningAccent,
    borderRadius: THEME.radius.sm,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  draftRestoreText: {
    color: colors.textOnDark,
    fontSize: 11,
    fontWeight: '700',
  },
  draftDiscardBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  draftDiscardText: {
    color: colors.warningTextDark,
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
    backgroundColor: colors.surfaceSubtle,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: colors.borderInput,
    padding: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.text,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: THEME.colors.muted,
    marginTop: 2,
    marginBottom: 12,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoPickerBtn: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderWidth: 1,
    borderColor: colors.borderDashed,
    borderStyle: 'dashed',
    borderRadius: THEME.radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 6,
  },
  photoIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: THEME.colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryDark,
  },
  previewContainer: {
    alignItems: 'center',
    gap: 8,
  },
  photoPreview: {
    width: '100%',
    height: 160,
    borderRadius: THEME.radius.md,
    backgroundColor: colors.borderWarm,
  },
  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerBright,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: THEME.radius.sm,
    marginTop: 4,
  },
  removePhotoText: {
    color: colors.textOnDark,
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
    color: THEME.colors.text,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helperText: {
    fontSize: 11,
    color: THEME.colors.muted,
    fontWeight: '500',
  },
  input: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderInput,
    borderRadius: THEME.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 13,
    color: THEME.colors.text,
    outlineWidth: 0,
  },
  inputError: {
    borderColor: THEME.colors.danger,
    backgroundColor: colors.dangerSoftBg,
  },
  errorText: {
    fontSize: 11,
    color: THEME.colors.danger,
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
    borderTopColor: colors.borderWarm,
    backgroundColor: colors.surfaceSubtle,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: THEME.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.muted,
  },
  submitBtn: {
    backgroundColor: THEME.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: THEME.radius.md,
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
    color: colors.textOnDark,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
