"use client";

import React, { useEffect } from "react";
import { useNotifications } from "@/contexts/NotificationsContext";

export default function NotificationToast() {
  const { notifications, dismissNotification, markRead } = useNotifications();

  useEffect(() => {
    const timers: Record<string, number> = {} as Record<string, number>;
    notifications.slice(0, 5).forEach((n) => {
      if (timers[n.id]) return;
      timers[n.id] = window.setTimeout(() => {
        dismissNotification(n.id);
      }, 5000);
    });
    return () => {
      Object.values(timers).forEach((t) => clearTimeout(t));
    };
  }, [notifications, dismissNotification]);

  if (notifications.length === 0) return null;

  return (
    <div aria-live="polite" className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {notifications.slice(0, 3).map((n) => (
        <div
          key={n.id}
          className="max-w-sm w-full bg-white dark:bg-gray-800 shadow-md rounded-lg p-3 border"
          onMouseEnter={() => markRead(n.id)}
        >
          <div className="font-semibold">{n.title}</div>
          {n.body ? <div className="text-sm text-gray-600 dark:text-gray-300">{n.body}</div> : null}
        </div>
      ))}
    </div>
  );
}
