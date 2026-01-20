"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { makeId, NotificationPayload } from "@/lib/notifications";

export interface Notification extends NotificationPayload {
  id: string;
  createdAt: string;
  read?: boolean;
}

interface NotificationsContextValue {
  notifications: Notification[];
  addNotification: (p: NotificationPayload) => Notification;
  dismissNotification: (id: string) => void;
  markRead: (id: string) => void;
  clearAll: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(
  null
);

const STORAGE_KEY = "app_notifications_v1";

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      if (typeof window === "undefined") return [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as Notification[];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (e) {
      // ignore
    }
  }, [notifications]);

  function addNotification(p: NotificationPayload) {
    const id = p.id ?? makeId();
    const createdAt = new Date().toISOString();
    const n: Notification = { id, createdAt, ...p } as Notification;
    setNotifications((s) => [n, ...s].slice(0, 100));
    // optionally trigger web notifications API
    try {
      if (typeof window !== "undefined" && "Notification" in window) {
        if (window.Notification.permission === "granted") {
          new window.Notification(p.title, { body: p.body });
        }
      }
    } catch (err) {
      // noop
    }
    return n;
  }

  function dismissNotification(id: string) {
    setNotifications((s) => s.filter((x) => x.id !== id));
  }

  function markRead(id: string) {
    setNotifications((s) =>
      s.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function clearAll() {
    setNotifications([]);
  }

  return (
    <NotificationsContext.Provider
      value={{ notifications, addNotification, dismissNotification, markRead, clearAll }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
