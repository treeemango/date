import { useEffect } from "react";
import { useNotifications } from "@/contexts/NotificationsContext";

export function useNotificationStream(userId: string) {
  const { addNotification } = useNotifications();

  useEffect(() => {
    const url = `/api/notifications/stream?userId=${encodeURIComponent(userId)}`;
    const es = new EventSource(url);
    es.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data);
        addNotification(notification);
      } catch {}
    };
    return () => {
      es.close();
    };
  }, [userId, addNotification]);
}
