import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { THEME } from '../constants/theme';

export interface FormField {
  key: string;
  label: string;
  placeholder?: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'image';
  options?: { label: string; value: string }[];
  required?: boolean;
  secureTextEntry?: boolean;
}

export type FormErrors = Record<string, string>;

interface EntityFormModalProps {
  visible: boolean;
  title: string;
  fields: FormField[];
  initialValues?: Record<string, string | number | null>;
  submitLabel: string;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => void | Promise<void>;
  onImagePick?: (key: string) => Promise<string | null>;
  validate?: (values: Record<string, string>) => FormErrors;
}

export default function EntityFormModal({ visible, title, fields, initialValues, submitLabel, loading, onClose, onSubmit, onImagePick, validate }: EntityFormModalProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [openSelect, setOpenSelect] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitInProgress = useRef(false);
  const isBusy = Boolean(loading) || submitting;

  useEffect(() => {
    if (visible) {
      // The form must reset when switching between create and edit modes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues(Object.fromEntries(fields.map((field) => [field.key, String(initialValues?.[field.key] ?? '')])));
      setErrors({});
      setSubmitError(null);
      setOpenSelect(null);
    }
  }, [visible, fields, initialValues]);

  const setValue = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setSubmitError(null);
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };
  const submit = async () => {
    if (isBusy || submitInProgress.current) return;
    setSubmitError(null);
    const nextErrors = validate?.(values) ?? {};
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    submitInProgress.current = true;
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : 'No se pudo guardar el formulario. Intenta nuevamente.');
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
        if (!isBusy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView edges={['top', 'bottom']} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <Pressable
                onPress={onClose}
                disabled={isBusy}
                accessibilityLabel="Cerrar formulario"
                accessibilityRole="button"
                accessibilityState={{ disabled: isBusy }}
              >
                <Text style={styles.close}>×</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
              {fields.map((field) => {
                const selected = field.options?.find((option) => option.value === values[field.key]);
                const fieldError = errors[field.key];
                const labelId = `${field.key}-label`;
                const errorId = `${field.key}-error`;
                const labelledBy = fieldError ? [labelId, errorId] : labelId;

                return (
                  <View key={field.key} style={[styles.field, openSelect === field.key && styles.openField]}>
                    <Text nativeID={labelId} style={styles.label}>
                      {field.label}{field.required ? ' *' : ''}
                    </Text>
                    {field.type === 'image' ? (
                      <View style={styles.imagePicker}>
                        {values[field.key] ? <Image source={{ uri: values[field.key] }} style={styles.imagePreview} /> : <Text style={styles.placeholder}>Ninguna imagen seleccionada</Text>}
                        <View style={styles.imageActions}>
                          <Pressable
                            style={styles.imageButton}
                            accessibilityRole="button"
                            accessibilityLabel={values[field.key] ? 'Cambiar imagen' : 'Seleccionar imagen'}
                            accessibilityHint="Abre la galería para elegir una imagen."
                            accessibilityState={{ disabled: isBusy }}
                            disabled={isBusy}
                            onPress={async () => {
                              const uri = await onImagePick?.(field.key);
                              if (uri) setValue(field.key, uri);
                            }}
                          >
                            <Text style={styles.imageButtonText}>{values[field.key] ? 'Cambiar imagen' : 'Seleccionar imagen'}</Text>
                          </Pressable>
                          {values[field.key] ? (
                            <Pressable
                              onPress={() => setValue(field.key, '')}
                              accessibilityRole="button"
                              accessibilityLabel="Quitar imagen"
                              accessibilityHint="Elimina la imagen seleccionada del formulario."
                              accessibilityState={{ disabled: isBusy }}
                              disabled={isBusy}
                            >
                              <Text style={styles.removeImage}>Quitar</Text>
                            </Pressable>
                          ) : null}
                        </View>
                      </View>
                    ) : field.type === 'select' ? (
                      <View>
                        <Pressable
                          style={[styles.input, fieldError && styles.inputError]}
                          accessibilityRole="button"
                          accessibilityLabel={fieldError ? `${field.label}. Error: ${fieldError}` : field.label}
                          accessibilityLabelledBy={labelledBy}
                          accessibilityHint={fieldError ? `Error: ${fieldError}` : undefined}
                          accessibilityState={{ expanded: openSelect === field.key, disabled: isBusy }}
                          disabled={isBusy}
                          onPress={() => setOpenSelect(openSelect === field.key ? null : field.key)}
                        >
                          <Text style={selected ? styles.inputText : styles.placeholder}>{selected?.label ?? field.placeholder ?? 'Seleccionar'}</Text>
                          <Text style={styles.chevron}>⌄</Text>
                        </Pressable>
                        {openSelect === field.key ? (
                          <View style={styles.options}>
                            {field.options?.map((option) => (
                              <Pressable
                                key={option.value}
                                style={styles.option}
                                accessibilityRole="button"
                                accessibilityLabel={option.label}
                                disabled={isBusy}
                                onPress={() => { setValue(field.key, option.value); setOpenSelect(null); }}
                              >
                                <Text style={styles.inputText}>{option.label}</Text>
                              </Pressable>
                            ))}
                          </View>
                        ) : null}
                      </View>
                    ) : (
                      <TextInput
                        style={[styles.input, fieldError && styles.inputError]}
                        value={values[field.key] ?? ''}
                        onChangeText={(value) => setValue(field.key, value)}
                        placeholder={field.placeholder}
                        placeholderTextColor={colors.textPlaceholder}
                        accessibilityLabel={fieldError ? `${field.label}. Error: ${fieldError}` : field.label}
                        accessibilityRole="none"
                        accessibilityLabelledBy={labelledBy}
                        accessibilityHint={fieldError ? `Error: ${fieldError}` : undefined}
                        keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                        secureTextEntry={field.secureTextEntry}
                        editable={!isBusy}
                      />
                    )}
                    {fieldError ? (
                      <Text
                        nativeID={errorId}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                        style={styles.error}
                      >
                        ⚠ {fieldError}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </ScrollView>
            {submitError ? (
              <View
                style={styles.submitErrorBanner}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                <Text style={styles.submitErrorText}>⚠ {submitError}</Text>
              </View>
            ) : null}
            <View style={styles.footer}>
              <Pressable
                style={styles.cancel}
                onPress={onClose}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
                accessibilityState={{ disabled: isBusy }}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={styles.submit}
                onPress={() => void submit()}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel={submitLabel}
                accessibilityState={{ disabled: isBusy, busy: isBusy }}
              >
                {isBusy ? <ActivityIndicator color={colors.textOnDark} /> : <Text style={styles.submitText}>{submitLabel}</Text>}
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoiding: { flex: 1 },
  overlay: { alignItems: 'center', backgroundColor: colors.modalOverlayDark, flex: 1, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 14 },
  modal: { backgroundColor: THEME.colors.surface, borderRadius: 18, maxHeight: '92%', maxWidth: 760, overflow: 'hidden', width: '100%' },
  header: { alignItems: 'center', borderBottomColor: THEME.colors.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  title: { color: THEME.colors.text, fontSize: 20, fontWeight: '800' },
  close: { color: colors.textCloseMuted, fontSize: 30, lineHeight: 30 },
  form: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, padding: 18 },
  field: { flexGrow: 1, flexBasis: '100%', minWidth: 160, zIndex: 1 },
  label: { color: colors.textLabelDark, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  input: { alignItems: 'center', borderColor: colors.borderField, borderRadius: 10, borderWidth: 1, color: THEME.colors.text, flexDirection: 'row', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 14, paddingVertical: 12 },
  inputError: { backgroundColor: colors.dangerInputBg, borderColor: colors.dangerInputBorder },
  imagePicker: { borderColor: colors.borderField, borderRadius: 10, borderWidth: 1, gap: 12, padding: 12 },
  imagePreview: { alignSelf: 'flex-start', borderRadius: 8, height: 110, width: 110 },
  imageActions: { alignItems: 'center', flexDirection: 'row', gap: 14 },
  imageButton: { backgroundColor: THEME.colors.primarySoft, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  imageButtonText: { color: THEME.colors.primaryDark, fontSize: 13, fontWeight: '700' },
  removeImage: { color: THEME.colors.danger, fontSize: 13, fontWeight: '700' },
  inputText: { color: THEME.colors.text, flex: 1, fontSize: 14 },
  placeholder: { color: colors.textPlaceholder, flex: 1, fontSize: 14 },
  chevron: { color: THEME.colors.text, fontSize: 20 },
  options: { backgroundColor: colors.surface, borderColor: colors.borderField, borderWidth: 1, elevation: 4, marginTop: 2, position: 'absolute', width: '100%', zIndex: 100, ...Platform.select({ web: { boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)' }, default: {} }) },
  openField: { zIndex: 1000 },
  option: { borderBottomColor: colors.borderGreenRow, borderBottomWidth: 1, padding: 13 },
  footer: { borderTopColor: THEME.colors.border, borderTopWidth: 1, flexDirection: 'row', gap: 10, justifyContent: 'flex-end', padding: 18 },
  cancel: { backgroundColor: colors.surfaceDisabled, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
  cancelText: { color: colors.textCancelDark, fontWeight: '700' },
  submit: { backgroundColor: THEME.colors.primary, borderRadius: 10, minWidth: 120, paddingHorizontal: 20, paddingVertical: 12 },
  submitText: { color: colors.textOnDark, fontWeight: '800', textAlign: 'center' },
  error: { color: colors.dangerTextBright, fontSize: 11, fontWeight: '700', marginTop: 5 },
  submitErrorBanner: { backgroundColor: colors.dangerInputBg, borderColor: colors.dangerInputBorder, borderTopWidth: 1, paddingHorizontal: 18, paddingVertical: 10 },
  submitErrorText: { color: colors.dangerTextBright, fontSize: 12, fontWeight: '700' },
});
