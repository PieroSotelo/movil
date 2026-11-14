import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

// Configurar el manejador para presentar notificaciones cuando la app está en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  }),
});

const CHANNEL_ID = 'suppliers-alerts';

export const NotificationService = {
  /**
   * Configura los canales de notificación en Android y asegura el canal con alta prioridad.
   */
  async init(): Promise<void> {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'Alertas de Proveedores',
          importance: AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#0F3D2E',
          sound: 'default',
        });
      } catch {
        // Canales no soportados en algunas plataformas
      }
    }
  },

  /**
   * Solicita permisos nativos de notificación al usuario.
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const settings = await Notifications.getPermissionsAsync();
      if (settings.granted || settings.ios?.status === IosAuthorizationStatus.PROVISIONAL) {
        return true;
      }
      const requested = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      return requested.granted;
    } catch {
      return false;
    }
  },

  /**
   * Dispara una notificación local inmediata al registrar o actualizar un proveedor.
   */
  async notifySupplierSaved(supplierName: string, ruc: string, isUpdate: boolean): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission && Platform.OS !== 'web') {
        // Aún se puede intentar en simulador o ignorar
      }
      await this.init();

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: isUpdate ? 'Proveedor Actualizado' : 'Nuevo Proveedor Registrado',
          body: `${supplierName} (RUC: ${ruc}) ha sido registrado exitosamente en el catálogo de Los Queens Agro.`,
          sound: 'default',
          data: { ruc, timestamp: Date.now() },
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
        },
        trigger: null, // Disparo inmediato
      });
      return id;
    } catch {
      return null;
    }
  },

  /**
   * Programa un recordatorio de auditoría comercial / fitosanitaria para un proveedor.
   */
  async scheduleSupplierAuditReminder(
    supplierName: string,
    ruc: string,
    delaySeconds: number,
    note?: string
  ): Promise<string | null> {
    try {
      await this.requestPermissions();
      await this.init();

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `Auditoría: ${supplierName}`,
          body: note
            ? `Nota: ${note} (RUC: ${ruc})`
            : `Recordatorio de homologación y revisión de documentos para el proveedor con RUC: ${ruc}.`,
          sound: 'default',
          data: { ruc, action: 'audit' },
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.max(1, delaySeconds),
        },
      });
      return id;
    } catch {
      return null;
    }
  },
};
