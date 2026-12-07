import { cn } from "@/lib/utils";
export function Avatar({ src, name, size = 36, className }: { src?: string | null; name?: string; size?: number; className?: string }) {
  const initials = (name ?? "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return src
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={src} alt={name ?? ""} style={{ width: size, height: size }} className={cn("rounded-full object-cover", className)} />
    : <span style={{ width: size, height: size }} className={cn("inline-flex items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand", className)}>{initials}</span>;
}
