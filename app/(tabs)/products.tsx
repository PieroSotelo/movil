import * as ImagePicker from 'expo-image-picker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import DataCard from '@/components/data-card';
import DataTable, { type Column } from '@/components/data-table';
import EmptyState from '@/components/empty-state';
import EntityFormModal, { FormField } from '@/components/entity-form-modal';
import ErrorState from '@/components/error-state';
import FilterChips from '@/components/filter-chips';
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
import { createProduct, deleteProduct, getCategories, getProducts, restoreProduct, updateProduct } from '@/services/products.service';
import { getSuppliers } from '@/services/suppliers.service';
import type { Category, Product, Supplier } from '@/types';
import { displayValue, formatDate, formatPrice } from '@/utils/format';
import { validateProduct } from '@/utils/form-validation';
import { getProductImages, setProductImage } from '@/utils/product-images';
import { showMessage } from '@/utils/feedback';

const blankProduct = { categoryId: '', supplierId: '', name: '', description: '', mediaUnit: 'L', unitPrice: '', quantity: '0', expirationDate: '', imageUri: '' };
const toDateInput = (value: string | null) => (value ? value.slice(0, 10) : '');

export default function ProductsScreen() {
  const resource = useResource(getProducts);
  const categories = useResource(getCategories);
  const suppliers = useResource(getSuppliers);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [productImages, setProductImages] = useState<Record<string, string>>({});
  const { isDesktop } = useBreakpoint();

  const getSearchText = useCallback(
    (item: Product) => `${item.name} ${item.description ?? ''}`,
    []
  );
  const { query, setQuery, filter, setFilter, filteredItems: items } = useEntityFilter({
    items: resource.data,
    getSearchText,
  });

  useEffect(() => {
    getProductImages().then(setProductImages).catch((error: unknown) => {
      showMessage('No se pudieron cargar las imágenes', error instanceof Error ? error.message : 'Intenta nuevamente.');
    });
  }, []);

  const fields: FormField[] = [
    { key: 'categoryId', label: 'Categoría', type: 'select', options: (categories.data ?? []).map((item: Category) => ({ value: item.id, label: String(item.name ?? item.id) })), required: true },
    { key: 'supplierId', label: 'Proveedor', type: 'select', options: (suppliers.data ?? []).map((item: Supplier) => ({ value: item.id, label: item.commercialName })), required: true },
    { key: 'name', label: 'Nombre del producto', placeholder: 'Ej: Herbicida Forte', required: true },
    { key: 'description', label: 'Descripción', placeholder: 'Describe el producto...' },
    { key: 'mediaUnit', label: 'Unidad de medida', type: 'select', options: [{ value: 'KG', label: 'Kilogramos (KG)' }, { value: 'L', label: 'Litros (L)' }, { value: 'SACO', label: 'Saco / Bolsa' }], required: true },
    { key: 'unitPrice', label: 'Precio unitario', type: 'number', placeholder: '0.00', required: true },
    { key: 'quantity', label: 'Cantidad / stock', type: 'number', placeholder: '0', required: true },
    { key: 'expirationDate', label: 'Fecha de vencimiento', type: 'date', placeholder: 'AAAA-MM-DD' },
    { key: 'imageUri', label: 'Imagen de referencia', type: 'image' },
  ];

  const openCreate = () => {
    setEditing(null);
    setFormVisible(true);
  };
  const openEdit = (item: Product) => {
    setEditing(item);
    setFormVisible(true);
  };

  const pickImage = async () => {
    const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showMessage(
        'Permiso de galería requerido',
        canAskAgain
          ? 'Para seleccionar una imagen de referencia del producto, permite el acceso a la galería de fotos.'
          : 'El permiso de galería fue denegado permanentemente. Puedes habilitarlo desde la configuración de tu dispositivo.'
      );
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });
    if (result.canceled || !result.assets[0]?.uri) return null;

    const uri = result.assets[0].uri;
    if (Platform.OS !== 'web') return uri;

    const blob = await fetch(uri).then((response) => response.blob());
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo preparar la imagen para guardarla localmente.'));
      reader.readAsDataURL(blob);
    });
  };

  const submit = async (values: Record<string, string>) => {
    const validationErrors = validateProduct(values);
    const firstError = Object.values(validationErrors)[0];
    if (firstError) {
      showMessage('Datos inválidos', firstError);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        categoryId: values.categoryId.trim(),
        supplierId: values.supplierId.trim(),
        name: values.name.trim(),
        description: values.description?.trim() || null,
        mediaUnit: values.mediaUnit?.trim() || null,
        unitPrice: Number(values.unitPrice) || 0,
        quantity: Number(values.quantity) || 0,
        expirationDate: values.expirationDate ? `${values.expirationDate}T00:00:00` : null,
      };
      const saved = editing ? await updateProduct(editing.id, payload) : await createProduct(payload);
      setFormVisible(false);
      resource.reload();
      try {
        await setProductImage(saved.id, values.imageUri || null);
        setProductImages(await getProductImages());
      } catch (error) {
        showMessage(
          'Producto guardado',
          `Los datos se guardaron, pero no se pudo actualizar su imagen local. ${error instanceof Error ? error.message : 'Intenta nuevamente.'}`,
        );
      }
    } catch (error) {
      showMessage('No se pudo guardar', error instanceof Error ? error.message : 'Intenta nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteProduct(id);
    } catch (error) {
      showMessage('No se pudo eliminar', error instanceof Error ? error.message : 'Intenta nuevamente.');
      return;
    }

    resource.reload();
    try {
      await setProductImage(id, null);
      setProductImages(await getProductImages());
    } catch (error) {
      showMessage(
        'Producto eliminado',
        `No se pudo limpiar su imagen local. ${error instanceof Error ? error.message : 'Intenta nuevamente.'}`,
      );
    }
  };

  const restore = async (id: string) => {
    try {
      await restoreProduct(id);
      resource.reload();
    } catch (error) {
      showMessage('No se pudo restaurar', error instanceof Error ? error.message : 'Intenta nuevamente.');
    }
  };

  const actions = (item: Product) => (
    <RecordActions active={item.state === 'A'} onEdit={() => openEdit(item)} onDelete={() => remove(item.id)} onRestore={() => restore(item.id)} />
  );

  const columns: Column<Product>[] = [
    { key: 'name', title: 'Nombre', width: 200, render: (item) => <Text style={styles.strong}>{item.name}</Text> },
    { key: 'description', title: 'Descripción', width: 240, render: (item) => <Text style={styles.cell} numberOfLines={2}>{item.description}</Text> },
    { key: 'unitPrice', title: 'Precio', width: 110, render: (item) => formatPrice(item.unitPrice) },
    { key: 'quantity', title: 'Stock', width: 120, render: (item) => `${displayValue(item.quantity)} ${displayValue(item.mediaUnit)}` },
    { key: 'expirationDate', title: 'Vencimiento', width: 130, render: (item) => formatDate(item.expirationDate) },
    { key: 'state', title: 'Estado', width: 110, render: (item) => <StatusBadge state={item.state} /> },
  ];

  return (
    <ScreenContainer>
      <TopBar
        title="Productos"
        subtitle="Catálogo agrícola disponible"
        rightElement={
          <View style={styles.toolbar}>
            <View style={styles.search}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar..." />
            </View>
            <FilterChips value={filter} onChange={setFilter} />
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
              title="+ Nuevo producto"
              variant="secondary"
              style={styles.addButton}
              labelStyle={styles.addText}
              onPress={openCreate}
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
        {!isDesktop && <SectionHeader title="Productos" subtitle="Catálogo agrícola disponible" actionLabel="+ Nuevo producto" onAction={openCreate} />}
        {!isDesktop && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nombre o descripción" />}
        {!isDesktop && <FilterChips value={filter} onChange={setFilter} />}
        {resource.loading ? <LoadingState label="Cargando productos..." /> : null}
        {!resource.loading && resource.error ? <ErrorState message={resource.error.message} onRetry={resource.reload} /> : null}
        {!resource.loading && !resource.error && !items.length ? <EmptyState label="No hay productos que coincidan." /> : null}
        {!resource.loading && !resource.error && items.length ? (
          isDesktop ? (
            <DataTable columns={columns} data={items} renderActions={actions} />
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <DataCard
                  key={item.id}
                  title={item.name}
                  subtitle={item.description ?? undefined}
                  imageUri={productImages[item.id]}
                  state={item.state}
                  actions={actions(item)}
                  fields={[
                    { label: 'Precio', value: formatPrice(item.unitPrice) },
                    { label: 'Stock', value: `${displayValue(item.quantity)} ${displayValue(item.mediaUnit)}` },
                    { label: 'Vencimiento', value: formatDate(item.expirationDate) },
                  ]}
                />
              ))}
            </View>
          )
        ) : null}
      </ScrollView>
      <EntityFormModal
        visible={formVisible}
        title={editing ? 'Editar producto' : 'Crear nuevo producto'}
        fields={fields}
        initialValues={editing ? { ...editing, expirationDate: toDateInput(editing.expirationDate), imageUri: productImages[editing.id] ?? '' } : blankProduct}
        submitLabel={editing ? 'Guardar cambios' : 'Crear producto'}
        loading={saving}
        validate={validateProduct}
        onClose={() => setFormVisible(false)}
        onImagePick={pickImage}
        onSubmit={submit}
      />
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
  strong: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  cell: { color: colors.textGreenDark, fontSize: 14, fontWeight: '500' },
});
