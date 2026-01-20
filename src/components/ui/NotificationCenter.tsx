"use client";

import React from "react";
import { useNotifications } from "@/contexts/NotificationsContext";

export default function NotificationCenter() {
  const { notifications, dismissNotification, clearAll, markRead } = useNotifications();

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Notifications</h3>
        <div className="flex gap-2">
          <button className="text-sm" onClick={() => clearAll()}>
            Clear
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="text-sm text-gray-500">No notifications</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="p-3 rounded border bg-white dark:bg-gray-800">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{n.title}</div>
                  {n.body ? <div className="text-sm text-gray-600 dark:text-gray-300">{n.body}</div> : null}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button className="text-sm" onClick={() => markRead(n.id)}>
                    Mark read
                  </button>
                  <button className="text-sm text-red-500" onClick={() => dismissNotification(n.id)}>
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
