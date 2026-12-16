import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string; hint?: string };

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(({ label, error, hint, className, ...p }, ref) => (
  <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold">{label}</span>}
    <textarea
      ref={ref}
      aria-invalid={!!error}
      className={cn(
        "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10",
        error ? "border-red-400" : "border-black/10",
        className,
      )}
      {...p}
    />
    {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : hint && <span className="mt-1 block text-xs text-black/50">{hint}</span>}
  </label>
));
Textarea.displayName = "Textarea";
