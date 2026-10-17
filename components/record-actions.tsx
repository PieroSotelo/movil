import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Theme } from '../constants/theme';

export default function RecordActions({ active, onEdit, onDelete, onRestore }: { active: boolean; onEdit: () => void; onDelete: () => void; onRestore: () => void }) {
  const confirm = (message: string, action: () => void) => Alert.alert(active ? 'Eliminar registro' : 'Restaurar registro', message, [{ text: 'Cancelar', style: 'cancel' }, { text: active ? 'Eliminar' : 'Restaurar', style: active ? 'destructive' : 'default', onPress: action }]);
  return (
    <View style={styles.container}>
      <Pressable onPress={onEdit} accessibilityLabel="Editar"><Ionicons name="create-outline" color={Theme.colors.primaryDark} size={19} /></Pressable>
      {active ? <Pressable onPress={() => confirm('El registro pasará a estado inactivo.', onDelete)} accessibilityLabel="Eliminar"><Ionicons name="trash-outline" color={Theme.colors.danger} size={19} /></Pressable> : <Pressable onPress={() => confirm('El registro volverá a estar activo.', onRestore)} accessibilityLabel="Restaurar"><Ionicons name="refresh-outline" color={Theme.colors.primary} size={19} /></Pressable>}
    </View>
  );
}

const styles = StyleSheet.create({ container: { alignItems: 'center', flexDirection: 'row', gap: 15 } });
