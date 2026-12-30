import type { AppNotification } from "@/types/api";

export type NoticeKind = "booking" | "success" | "warning" | "listing" | "account";

/** Icon family for a notification, derived from its server-side type ("booking.confirmed" etc.). */
export function noticeKind(type: string): NoticeKind {
  if (type === "booking.confirmed" || type === "property.approved" || type === "account.activated") return "success";
  if (["booking.rejected", "booking.cancelled", "property.rejected", "property.suspended", "account.suspended", "account.disabled"].includes(type)) return "warning";
  if (type.startsWith("booking.")) return "booking";
  if (type.startsWith("property.")) return "listing";
  return "account";
}

export const targetOf = (n: AppNotification) => n.data?.target ?? null;

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "Just now";
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

/** Where a notification should take you (web paths). */
export function hrefFor(target?: string | null) {
  switch (target) {
    case "bookings": return "/bookings";
    case "host-bookings": return "/host/bookings";
    case "listings": return "/host/listings";
    case "profile": return "/profile";
    default: return "/notifications";
  }
}
