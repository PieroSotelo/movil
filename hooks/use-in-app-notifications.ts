import { useCallback, useMemo, useRef, useState } from 'react';

export type InAppNotificationType = 'created' | 'updated' | 'deleted' | 'restored' | 'deactivated';

export interface InAppNotification {
  id: string;
  type: InAppNotificationType;
  title: string;
  message: string;
  createdAt: Date;
  read: boolean;
}

export function useInAppNotifications(maxItems = 20) {
  const [latestNotification, setLatestNotification] = useState<InAppNotification | null>(null);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const sequenceRef = useRef(0);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const addNotification = useCallback(
    (type: InAppNotificationType, title: string, message: string) => {
      sequenceRef.current += 1;
      const entry: InAppNotification = {
        id: `${sequenceRef.current}`,
        type,
        title,
        message,
        createdAt: new Date(),
        read: false,
      };
      setLatestNotification(entry);
      setNotifications((current) => [entry, ...current].slice(0, maxItems));
    },
    [maxItems],
  );

  const openNotifications = useCallback(() => {
    setModalVisible(true);
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const closeNotifications = useCallback(() => {
    setModalVisible(false);
  }, []);

  const clearLatest = useCallback(() => {
    setLatestNotification(null);
  }, []);

  const clearHistory = useCallback(() => {
    setNotifications([]);
    setLatestNotification(null);
  }, []);

  return {
    latestNotification,
    notifications,
    unreadCount,
    modalVisible,
    addNotification,
    openNotifications,
    closeNotifications,
    clearLatest,
    clearHistory,
  };
}

export default useInAppNotifications;
