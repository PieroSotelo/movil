import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Theme } from '../constants/theme';

export default function RecordActions({ active, onEdit, onDelete, onRestore }: { active: boolean; onEdit: () => void; onDelete: () => void; onRestore: () => void }) {
  const confirm = (message: string, action: () => void) => {
    const title = active ? 'Eliminar registro' : 'Restaurar registro';
    const actionLabel = active ? 'Eliminar' : 'Restaurar';

    if (Platform.OS === 'web') {
      if (globalThis.confirm(`${title}\n\n${message}`)) {
        action();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: actionLabel, style: active ? 'destructive' : 'default', onPress: action },
    ]);
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onEdit}
        accessibilityLabel="Editar"
        accessibilityRole="button"
      >
        <Ionicons name="create-outline" color={Theme.colors.primaryDark} size={19} />
      </Pressable>
      {active ? (
        <Pressable
          onPress={() => confirm('El registro pasará a estado inactivo.', onDelete)}
          accessibilityLabel="Eliminar"
          accessibilityRole="button"
        >
          <Ionicons name="trash-outline" color={Theme.colors.danger} size={19} />
        </Pressable>
      ) : (
        <Pressable
          onPress={() => confirm('El registro volverá a estar activo.', onRestore)}
          accessibilityLabel="Restaurar"
          accessibilityRole="button"
        >
          <Ionicons name="refresh-outline" color={Theme.colors.primary} size={19} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { alignItems: 'center', flexDirection: 'row', gap: 15 } });
