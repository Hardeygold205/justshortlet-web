import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const naira = (n: number | string) =>
  `₦${Number(n).toLocaleString("en-NG")}`;
export const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const fullName = (
  p?: { firstName?: string; lastName?: string } | null,
  fallback = "",
) => [p?.firstName, p?.lastName].filter(Boolean).join(" ") || fallback;
export const coverUrl = (
  imgs?: { isCover?: boolean; upload?: { url: string } }[],
) => (imgs?.find((i) => i.isCover) ?? imgs?.[0])?.upload?.url;
