import type { ReactNode } from "react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { fmtDate, fullName, naira } from "@/lib/utils";
import type { Booking } from "@/types/api";

const tone = { PENDING: "amber", CONFIRMED: "green", COMPLETED: "green", CANCELLED: "gray", REJECTED: "red" } as const;
type Action = { label: string; variant?: "outline" | "primary" | "danger"; onClick: () => void };

export function BookingList({ bookings, loading, empty, actions, showGuest }: { bookings?: Booking[]; loading?: boolean; empty: ReactNode; actions: (b: Booking) => Action | Action[] | false; showGuest?: boolean }) {
  if (loading) return <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  if (!bookings?.length) return <div className="py-16 text-center">{empty}</div>;
  return (
    <div className="space-y-4">
      {bookings.map((b) => {
        const a = actions(b); const list = Array.isArray(a) ? a : a ? [a] : [];
        return (
          <Card key={b.id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-3"><h3 className="font-bold">{b.property.title}</h3><Badge tone={tone[b.status]}>{b.status}</Badge></div>
              <p className="text-sm text-black/60">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {b.nights} nights · {b.guests} guests</p>
              {showGuest && <p className="text-sm text-black/60">Guest: {fullName(b.user?.profile, b.user?.email ?? "Guest")}{b.guestNote ? ` — “${b.guestNote}”` : ""}</p>}
            </div>
            <div className="flex items-center gap-3"><p className="font-extrabold">{naira(b.total)}</p>{list.map((x) => <Button key={x.label} size="sm" variant={x.variant ?? "outline"} onClick={x.onClick}>{x.label}</Button>)}</div>
          </Card>
        );
      })}
    </div>
  );
}
