"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarDays,
  CheckCircle2,
  Home,
  User,
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useLatestNotifications,
  useNotificationStream,
  useReadMutations,
  useUnread,
} from "@/hooks/useNotifications";
import {
  hrefFor,
  noticeKind,
  timeAgo,
  type NoticeKind,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";

export const NOTICE_ICON: Record<
  NoticeKind,
  { Icon: typeof Bell; cls: string }
> = {
  booking: { Icon: CalendarDays, cls: "bg-brand/10 text-brand" },
  success: { Icon: CheckCircle2, cls: "bg-brand/10 text-brand" },
  warning: { Icon: AlertCircle, cls: "bg-amber-100 text-amber-800" },
  listing: { Icon: Home, cls: "bg-brand/10 text-brand" },
  account: { Icon: User, cls: "bg-black/5 text-ink" },
};

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useNotificationStream();
  const unread = useUnread();
  const { data, isLoading } = useLatestNotifications(8);
  const { markRead, markAllRead } = useReadMutations();

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  const items = data?.notifications ?? [];
  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className="relative flex size-10 items-center justify-center rounded-full border border-black/10 bg-white hover:shadow-sm">
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4.5 text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute inset-x-3 top-full z-80 mt-1 max-h-[calc(100dvh-6rem)] overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/10 sm:inset-x-auto sm:right-0 sm:mt-6 sm:max-h-none sm:w-96">
          <div className="flex items-center justify-between gap-2 border-b border-black/5 px-4 py-3">
            <p className="font-bold">Notifications</p>
            <div className="flex shrink-0 items-center gap-3 text-xs font-semibold text-brand">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={() => markAllRead.mutate()}
                  className="hover:underline">
                  Mark all read
                </button>
              )}
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="hover:underline">
                View all
              </Link>
            </div>
          </div>
          <div className="max-h-[min(24rem,calc(100dvh-10rem))] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : !items.length ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-sm text-black/55">
                <BellOff size={26} />
                No notifications yet
              </div>
            ) : (
              items.map((n) => {
                const { Icon, cls } = NOTICE_ICON[noticeKind(n.type)],
                  isNew = !n.readAt;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (isNew) markRead.mutate(n.id);
                      setOpen(false);
                      router.push(hrefFor(n.data?.target));
                    }}
                    className={cn(
                      "flex w-full gap-3 px-4 py-3 text-left transition hover:bg-sand/60",
                      isNew && "bg-brand/5",
                    )}>
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        cls,
                      )}>
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {n.title}
                        </span>
                        <span className="shrink-0 text-xs text-black/45">
                          {timeAgo(n.createdAt)}
                        </span>
                      </span>
                      <span className="line-clamp-2 text-xs text-black/60">
                        {n.body}
                      </span>
                    </span>
                    {isNew && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
