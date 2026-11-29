export type NotificationDestination = '/(tabs)/suppliers';

let onNavigate: ((destination: NotificationDestination) => void) | undefined;

async function requestPermissions(): Promise<boolean> {
  if (!('Notification' in globalThis)) return false;
  if (globalThis.Notification.permission === 'granted') return true;
  if (globalThis.Notification.permission === 'denied') return false;
  return (await globalThis.Notification.requestPermission()) === 'granted';
}

function showBrowserNotification(title: string, body: string): string {
  const notification = new globalThis.Notification(title, { body });
  notification.onclick = () => {
    window.focus();
    onNavigate?.('/(tabs)/suppliers');
    notification.close();
  };
  return `${Date.now()}`;
}

export const NotificationService = {
  async init(): Promise<void> {},

  async requestPermissions(): Promise<boolean> {
    return requestPermissions();
  },

  registerNotificationListeners(
    navigate?: (destination: NotificationDestination) => void,
  ): () => void {
    onNavigate = navigate;
    return () => {
      if (onNavigate === navigate) onNavigate = undefined;
    };
  },

  async notifySupplierSaved(
    supplierName: string,
    ruc: string,
    isUpdate: boolean,
  ): Promise<string | null> {
    if (!('Notification' in globalThis) || globalThis.Notification.permission !== 'granted') return null;
    return showBrowserNotification(
      isUpdate ? 'Proveedor actualizado' : 'Nuevo proveedor registrado',
      `${supplierName} (RUC: ${ruc}) se guardó correctamente.`,
    );
  },

  async scheduleSupplierAuditReminder(
    supplierName: string,
    ruc: string,
    delaySeconds: number,
    note?: string,
  ): Promise<string | null> {
    if (!(await requestPermissions())) return null;
    const id = `${Date.now()}`;
    setTimeout(() => {
      showBrowserNotification(
        `Auditoría: ${supplierName}`,
        note
          ? `Nota: ${note} (RUC: ${ruc})`
          : `Recordatorio de revisión de documentos para el proveedor con RUC: ${ruc}.`,
      );
    }, Math.max(1, delaySeconds) * 1000);
    return id;
  },
};

export default NotificationService;
