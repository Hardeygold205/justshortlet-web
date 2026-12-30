"use client";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationsApi } from "@/lib/api/services";
import { connectNotificationStream } from "@/lib/notifications-stream";
import { useAuth } from "@/hooks/useAuth";
import type { AppNotification } from "@/types/api";

export const UNREAD_KEY = ["notifications", "unread"] as const;

/** Unread count from the server (read state follows the user across devices and browsers). */
export function useUnread() {
  const { isAuthed } = useAuth();
  const q = useQuery({ queryKey: UNREAD_KEY, queryFn: async () => (await notificationsApi.unreadCount()).unread, enabled: isAuthed, refetchInterval: 60_000, refetchOnWindowFocus: true });
  return q.data ?? 0;
}

export function useLatestNotifications(limit = 8) {
  const { isAuthed } = useAuth();
  return useQuery({ queryKey: ["notifications", "list", limit], queryFn: () => notificationsApi.list({ limit }), enabled: isAuthed });
}

export function useReadMutations() {
  const qc = useQueryClient();
  const sync = (r: { unread: number }) => { qc.setQueryData(UNREAD_KEY, r.unread); qc.invalidateQueries({ queryKey: ["notifications"] }); };
  return {
    markRead: useMutation({ mutationFn: (id: string) => notificationsApi.markRead(id), onSuccess: sync }),
    markAllRead: useMutation({ mutationFn: () => notificationsApi.markAllRead(), onSuccess: sync }),
  };
}

/** Keeps the bell live: new notifications arrive the moment the server creates them. Mount once. */
export function useNotificationStream() {
  const { isAuthed } = useAuth();
  const qc = useQueryClient();
  useEffect(() => {
    if (!isAuthed) return;
    return connectNotificationStream((event, data) => {
      const d = data as { notification?: AppNotification; unread: number };
      qc.setQueryData(UNREAD_KEY, d.unread);
      qc.invalidateQueries({ queryKey: ["notifications"] });
      if (event === "notification" && d.notification) toast(d.notification.title, { description: d.notification.body });
    });
  }, [isAuthed, qc]);
}
