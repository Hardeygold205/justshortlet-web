import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5", className)} {...p} />;
const tone = { green: "bg-brand/10 text-brand", amber: "bg-amber-100 text-amber-800", red: "bg-red-100 text-red-700", gray: "bg-black/5 text-black/60" };
export const Badge = ({ tone: t = "gray", children }: { tone?: keyof typeof tone; children: React.ReactNode }) => <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", tone[t])}>{children}</span>;
