"use client";
import { useRef } from "react";

export function OtpInput({ value, onChange, length = 6 }: { value: string; onChange: (v: string) => void; length?: number }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, c: string) => {
    const next = value.padEnd(length, " ").split(""); next[i] = c || " ";
    onChange(next.join("").trimEnd().replace(/ /g, ""));
    if (c && refs.current[i + 1]) refs.current[i + 1]!.focus();
  };
  return (
    <div className="flex justify-between gap-2" onPaste={(e) => { e.preventDefault(); onChange(e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length)); }}>
      {Array.from({ length }, (_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" maxLength={1} value={value[i] ?? ""}
          onChange={(e) => set(i, e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => e.key === "Backspace" && !value[i] && refs.current[i - 1]?.focus()}
          className="size-12 rounded-xl border border-black/10 bg-white text-center text-lg font-bold outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
      ))}
    </div>
  );
}
