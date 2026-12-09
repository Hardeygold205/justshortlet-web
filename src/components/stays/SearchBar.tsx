"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AREA_SUGGESTIONS, type GuestSelection } from "@/constants/stays-data";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

type ActivePanel = "where" | "when" | "who" | null;

export interface SearchBarProps {
  compact?: boolean;
  initialCity?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  onSearch?: (params: URLSearchParams) => void;
  className?: string;
}

const MONTHS_2026_2027 = [
  "Dec 2026",
  "Jan 2027",
  "Feb 2027",
  "Mar 2027",
  "Apr 2027",
  "May 2027",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function fmtISO(y: number, m: number, d: number) {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}

export function SearchBar({
  compact = false,
  initialCity = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = 2,
  onSearch,
  className,
}: SearchBarProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  const [expandedInCompact, setExpandedInCompact] = useState(false);
  const isCompactPill = compact && !expandedInCompact;

  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [city, setCity] = useState(initialCity);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);

  const [dateTab, setDateTab] = useState<"dates" | "flexible">("dates");
  const [flexStay, setFlexStay] = useState<"weekend" | "week" | "month">(
    "weekend",
  );
  const [flexMonths, setFlexMonths] = useState<string[]>(["Dec 2026"]);

  const [guests, setGuests] = useState<GuestSelection>({
    adults: Math.max(1, initialGuests),
    children: 0,
    infants: 0,
  });

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setActivePanel(null);
        setExpandedInCompact(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filteredAreas = useMemo(() => {
    const q = city.trim().toLowerCase();
    if (!q) return AREA_SUGGESTIONS;
    return AREA_SUGGESTIONS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q),
    );
  }, [city]);

  const totalBookableGuests = guests.adults + guests.children;

  const whenSummary = useMemo(() => {
    if (dateTab === "flexible") {
      const mText = flexMonths.length
        ? flexMonths.slice(0, 2).join(", ")
        : "Anytime";
      return `Flexible · ${flexStay} (${mText})`;
    }
    if (checkIn && checkOut) return `${checkIn} → ${checkOut}`;
    if (checkIn) return `From ${checkIn}`;
    return "Add dates";
  }, [dateTab, flexStay, flexMonths, checkIn, checkOut]);

  const whoSummary = useMemo(() => {
    const parts: string[] = [];
    if (totalBookableGuests > 0) {
      parts.push(
        `${totalBookableGuests} guest${totalBookableGuests === 1 ? "" : "s"}`,
      );
    }
    if (guests.infants > 0) {
      parts.push(`${guests.infants} infant${guests.infants === 1 ? "" : "s"}`);
    }
    return parts.length ? parts.join(", ") : "Add guests";
  }, [totalBookableGuests, guests.infants]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; iso?: string }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: fmtISO(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const pickDay = (iso: string) => {
    setDateTab("dates");
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(iso);
      setCheckOut("");
    } else if (iso < checkIn) {
      setCheckOut(checkIn);
      setCheckIn(iso);
    } else if (iso === checkIn) {
      setCheckIn("");
    } else {
      setCheckOut(iso);
    }
  };

  const stepGuest = (key: keyof GuestSelection, delta: number) => {
    setGuests((prev) => {
      const nextVal = Math.max(0, prev[key] + delta);
      if (key === "adults") {
        return { ...prev, adults: Math.max(1, nextVal) };
      }
      if (
        (prev.children > 0 || prev.infants > 0 || nextVal > 0) &&
        prev.adults < 1
      ) {
        return { ...prev, adults: 1, [key]: nextVal };
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = new URLSearchParams();
    if (city.trim()) q.set("city", city.trim());
    if (dateTab === "dates") {
      if (checkIn) q.set("checkIn", checkIn);
      if (checkOut) q.set("checkOut", checkOut);
    } else {
      q.set("flexible", flexStay);
      if (flexMonths.length) q.set("months", flexMonths.join(","));
    }
    if (totalBookableGuests > 0) q.set("guests", String(totalBookableGuests));
    if (guests.children > 0) q.set("children", String(guests.children));
    if (guests.infants > 0) q.set("infants", String(guests.infants));

    setActivePanel(null);
    setExpandedInCompact(false);

    if (onSearch) {
      onSearch(q);
    } else {
      router.push(`${ROUTES.stays}?${q.toString()}`);
    }
  };

  if (isCompactPill) {
    return (
      <div ref={rootRef} className={cn("relative", className)}>
        <button
          type="button"
          onClick={() => {
            setExpandedInCompact(true);
            setActivePanel("where");
          }}
          className="flex items-center divide-x divide-black/10 rounded-full border border-black/10 bg-white px-2 py-1.5 text-left text-xs shadow-sm transition hover:shadow-md">
          <span className="truncate px-3 font-semibold text-ink">
            {city || "Anywhere"}
          </span>
          <span className="hidden truncate px-3 font-medium text-black/65 sm:inline">
            {whenSummary}
          </span>
          <span className="flex items-center gap-2 pl-3 pr-1 font-medium text-black/65">
            <span className="truncate">{whoSummary}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white">
              <Search size={13} />
            </span>
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative z-40 w-full",
        compact && "fixed left-1/2 top-22 w-[min(94vw,860px)] -translate-x-1/2",
        className,
      )}>
      <form
        onSubmit={submitSearch}
        className="grid items-center gap-1 rounded-3xl border border-black/10 bg-white p-2 text-ink shadow-2xl md:grid-cols-[1.35fr_1.3fr_1.15fr_auto]">
        {/* WHERE */}
        <div
          onClick={() => setActivePanel("where")}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 transition",
            activePanel === "where"
              ? "bg-sand/80 ring-1 ring-black/15"
              : "hover:bg-cream",
          )}>
          <MapPin size={18} className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wide text-black/45">
              Where
            </span>
            <input
              type="text"
              value={city}
              onFocus={() => setActivePanel("where")}
              onChange={(e) => {
                setCity(e.target.value);
                setActivePanel("where");
              }}
              placeholder="Search Maitama, Wuse 2, Jabi…"
              className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-black/40"
            />
          </div>
          {city && (
            <button
              type="button"
              aria-label="Clear location"
              onClick={(e) => {
                e.stopPropagation();
                setCity("");
              }}
              className="rounded-full p-1 text-black/45 hover:bg-black/5 hover:text-ink">
              <X size={14} />
            </button>
          )}
        </div>

        {/* WHEN (DATES + FLEXIBLE) */}
        <div
          onClick={() => setActivePanel("when")}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 transition",
            activePanel === "when"
              ? "bg-sand/80 ring-1 ring-black/15"
              : "hover:bg-cream",
          )}>
          <CalendarDays size={18} className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wide text-black/45">
              When
            </span>
            <p className="truncate text-sm font-medium text-ink">
              {whenSummary}
            </p>
          </div>
        </div>

        {/* WHO (ADULTS / CHILDREN / INFANTS) */}
        <div
          onClick={() => setActivePanel("who")}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 transition",
            activePanel === "who"
              ? "bg-sand/80 ring-1 ring-black/15"
              : "hover:bg-cream",
          )}>
          <Users size={18} className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wide text-black/45">
              Who
            </span>
            <p className="truncate text-sm font-medium text-ink">
              {whoSummary}
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-sm font-semibold text-white shadow-sm transition hover:opacity-95">
          <Search size={16} />
          <span>Search</span>
        </button>
      </form>

      {/* WHERE DROPDOWN */}
      {activePanel === "where" && (
        <div className="mt-2 w-full rounded-3xl border border-black/10 bg-white p-4 text-ink shadow-2xl md:w-96">
          <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wide text-black/45">
            Suggested areas in Abuja
          </p>
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {filteredAreas.map((area) => (
              <li key={area.name}>
                <button
                  type="button"
                  onClick={() => {
                    setCity(area.name);
                    setActivePanel("when");
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-sand">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-brand">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {area.name}
                    </p>
                    <p className="text-xs text-black/55">{area.subtitle}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* WHEN DROPDOWN (DATES + FLEXIBLE) */}
      {activePanel === "when" && (
        <div className="mt-2 w-full rounded-3xl border border-black/10 bg-white p-5 text-ink shadow-2xl md:w-110">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-sand p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDateTab("dates")}
                className={cn(
                  "rounded-full px-4 py-1.5 transition",
                  dateTab === "dates"
                    ? "bg-white text-ink shadow-xs"
                    : "text-black/60",
                )}>
                Dates
              </button>
              <button
                type="button"
                onClick={() => setDateTab("flexible")}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-4 py-1.5 transition",
                  dateTab === "flexible"
                    ? "bg-white text-ink shadow-xs"
                    : "text-black/60",
                )}>
                Flexible
              </button>
            </div>
            {(checkIn || checkOut) && dateTab === "dates" && (
              <button
                type="button"
                onClick={() => {
                  setCheckIn("");
                  setCheckOut("");
                }}
                className="text-xs font-semibold text-black/55 underline hover:text-ink">
                Clear dates
              </button>
            )}
          </div>

          {dateTab === "dates" ? (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 0) {
                      setViewMonth(11);
                      setViewYear((y) => y - 1);
                    } else setViewMonth((m) => m - 1);
                  }}
                  className="rounded-full p-2 hover:bg-sand">
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-bold">
                  {new Date(viewYear, viewMonth).toLocaleString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 11) {
                      setViewMonth(0);
                      setViewYear((y) => y + 1);
                    } else setViewMonth((m) => m + 1);
                  }}
                  className="rounded-full p-2 hover:bg-sand">
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-black/45">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                {calendarDays.map((cell, idx) => {
                  if (!cell.day || !cell.iso)
                    return <div key={idx} className="h-9" />;
                  const isStart = cell.iso === checkIn;
                  const isEnd = cell.iso === checkOut;
                  const inRange =
                    checkIn &&
                    checkOut &&
                    cell.iso > checkIn &&
                    cell.iso < checkOut;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => pickDay(cell.iso!)}
                      className={cn(
                        "h-9 rounded-full font-medium transition",
                        isStart || isEnd
                          ? "bg-ink font-bold text-white"
                          : inRange
                            ? "bg-sand text-ink"
                            : "hover:bg-cream",
                      )}>
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-black/60">
                  How long would you like to stay?
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["weekend", "A weekend"],
                      ["week", "A week"],
                      ["month", "A month"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFlexStay(val)}
                      className={cn(
                        "rounded-2xl border px-3 py-2 text-xs font-semibold transition",
                        flexStay === val
                          ? "border-ink bg-ink text-white"
                          : "border-black/10 hover:border-black/30",
                      )}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-black/60">
                  Go anytime in
                </p>
                <div className="flex flex-wrap gap-2">
                  {MONTHS_2026_2027.map((m) => {
                    const selected = flexMonths.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() =>
                          setFlexMonths((prev) =>
                            selected
                              ? prev.filter((x) => x !== m)
                              : [...prev, m],
                          )
                        }
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                          selected
                            ? "border-ink bg-sand font-semibold text-ink"
                            : "border-black/10 text-black/70 hover:bg-cream",
                        )}>
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* WHO DROPDOWN (ADULTS, CHILDREN, INFANTS) */}
      {activePanel === "who" && (
        <div className="mt-2 ml-auto w-full rounded-3xl border border-black/10 bg-white p-5 text-ink shadow-2xl md:w-96">
          {(
            [
              {
                key: "adults" as const,
                title: "Adults",
                subtitle: "Ages 13 or above",
                value: guests.adults,
                min: 1,
              },
              {
                key: "children" as const,
                title: "Children",
                subtitle: "Ages 2–12",
                value: guests.children,
                min: 0,
              },
              {
                key: "infants" as const,
                title: "Infants",
                subtitle: "Under 2",
                value: guests.infants,
                min: 0,
              },
            ] as const
          ).map((row, idx) => (
            <div
              key={row.key}
              className={cn(
                "flex items-center justify-between py-3.5",
                idx > 0 && "border-t border-black/5",
              )}>
              <div>
                <p className="text-sm font-semibold">{row.title}</p>
                <p className="text-xs text-black/55">{row.subtitle}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={row.value <= row.min}
                  onClick={() => stepGuest(row.key, -1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 disabled:cursor-not-allowed disabled:opacity-30 hover:border-ink">
                  <Minus size={14} />
                </button>
                <span className="w-5 text-center text-sm font-semibold">
                  {row.value}
                </span>
                <button
                  type="button"
                  onClick={() => stepGuest(row.key, 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 hover:border-ink">
                  <Plus size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
