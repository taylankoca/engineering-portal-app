"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type UnreadNotificationsContextValue = {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
};

const UnreadNotificationsContext = createContext<UnreadNotificationsContextValue>({
  unreadCount: 0,
  setUnreadCount: () => {},
});

export function UnreadNotificationsProvider({ children }: { children: ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);
  return (
    <UnreadNotificationsContext.Provider value={{ unreadCount, setUnreadCount }}>
      {children}
    </UnreadNotificationsContext.Provider>
  );
}

export function useUnreadNotifications() {
  return useContext(UnreadNotificationsContext);
}
