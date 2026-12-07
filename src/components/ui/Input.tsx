"use client";
import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; hint?: string };

export const Input = forwardRef<HTMLInputElement, Props>(({ label, error, hint, className, type, ...p }, ref) => {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-semibold">{label}</span>}
      <span className="relative block">
        <input ref={ref} type={isPw && show ? "text" : type} aria-invalid={!!error}
          className={cn("w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10", error ? "border-red-400" : "border-black/10", isPw && "pr-11", className)} {...p} />
        {isPw && <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-ink" aria-label="Toggle password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
      </span>
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : hint && <span className="mt-1 block text-xs text-black/50">{hint}</span>}
    </label>
  );
});
Input.displayName = "Input";
