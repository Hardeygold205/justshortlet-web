"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { BellOff, BellRing } from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { NOTICE_ICON } from "@/components/layouts/NotificationBell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Container, Text } from "@/components/ui/Typography";
import { notificationsApi } from "@/lib/api/services";
import { hrefFor, noticeKind, timeAgo } from "@/lib/notifications";
import { useAuth } from "@/hooks/useAuth";
import { useReadMutations } from "@/hooks/useNotifications";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { cn } from "@/lib/utils";

function PushCard() {
  const { state, enable, disable } = usePushNotifications();
  const run = (fn: () => Promise<void>) => fn().catch((e: Error) => toast.error(e.message));
  if (state === "loading" || state === "unsupported") return null;
  return (
    <Card className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3"><BellRing className="mt-0.5 text-brand" size={20} /><div><p className="font-semibold">Browser notifications</p><Text className="text-sm">{state === "denied" ? "Blocked in your browser settings. Allow notifications for this site to turn them on." : "Get booking updates even when JustShortlet isn’t open."}</Text></div></div>
      {state === "off" && <Button size="sm" onClick={() => run(enable)}>Turn on</Button>}
      {state === "on" && <Button size="sm" variant="outline" onClick={() => run(disable)}>Turn off</Button>}
    </Card>
  );
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { markRead, markAllRead } = useReadMutations();
  const q = useInfiniteQuery({
    queryKey: ["notifications", "list-all", user?.id], enabled: !!user, initialPageParam: 1,
    queryFn: ({ pageParam }) => notificationsApi.list({ page: pageParam, limit: 20 }),
    getNextPageParam: (last) => (last.pagination.hasNextPage ? last.pagination.currentPage + 1 : undefined),
  });
  const items = useMemo(() => (q.data?.pages ?? []).flatMap((p) => p.notifications), [q.data]);
  const unread = q.data?.pages[0]?.unread ?? 0;

  return (
    <RequireAuth>
      <PageHeader eyebrow="Updates" title="Notifications" text="Booking updates and account alerts." />
      <Container className="max-w-3xl space-y-3 py-10">
        <PushCard />
        {unread > 0 && <div className="flex justify-end"><Button size="sm" variant="outline" loading={markAllRead.isPending} onClick={() => markAllRead.mutate()}>Mark all as read ({unread})</Button></div>}
        {q.isLoading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)
          : !items.length ? <div className="flex flex-col items-center gap-3 py-16 text-center"><BellOff size={32} className="text-black/40" /><Text>No notifications yet.</Text></div>
          : items.map((n) => {
              const { Icon, cls } = NOTICE_ICON[noticeKind(n.type)], isNew = !n.readAt;
              return (
                <button key={n.id} type="button" onClick={() => { if (isNew) markRead.mutate(n.id); router.push(hrefFor(n.data?.target)); }} className={cn("flex w-full gap-4 rounded-2xl p-4 text-left ring-1 ring-black/5 transition hover:bg-white", isNew ? "bg-white shadow-sm" : "bg-transparent")}>
                  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", cls)}><Icon size={20} /></span>
                  <span className="min-w-0 flex-1"><span className="flex justify-between gap-3"><span className="font-semibold">{n.title}</span><span className="shrink-0 text-xs text-black/45">{timeAgo(n.createdAt)}</span></span><span className="mt-0.5 block text-sm text-black/60">{n.body}</span></span>
                  {isNew && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-brand" />}
                </button>
              );
            })}
        {q.hasNextPage && <div className="flex justify-center pt-2"><Button variant="outline" loading={q.isFetchingNextPage} onClick={() => q.fetchNextPage()}>Load more</Button></div>}
      </Container>
    </RequireAuth>
  );
}
