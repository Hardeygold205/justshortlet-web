"use client";

import { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { StayCard, toStay } from "@/components/stays/StayCard";
import { amenityIcon } from "@/components/stays/amenity-icon";
import { Skeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Typography";
import { propertiesApi } from "@/lib/api/services";
import { isRangeAvailable, resolveProperties } from "@/constants/stays-data";
import { cn } from "@/lib/utils";

const StaysMap = dynamic(() => import("@/components/stays/StaysMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

function StaysContent() {
  const sp = useSearchParams();
  const city = sp.get("city") ?? "";
  const checkIn = sp.get("checkIn") ?? "";
  const checkOut = sp.get("checkOut") ?? "";
  const guests = Number(sp.get("guests") || 0) || undefined;

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const amenitiesQ = useQuery({
    queryKey: ["amenities"],
    queryFn: propertiesApi.amenities,
    staleTime: 10 * 60_000,
  });

  const q = useQuery({
    queryKey: [
      "stays-list",
      city,
      guests,
      checkIn,
      checkOut,
      selectedAmenities,
    ],
    queryFn: () =>
      propertiesApi.list({
        page: 1,
        limit: 48,
        city: city || undefined,
        guests,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined,
        amenities: selectedAmenities.length
          ? selectedAmenities.join(",")
          : undefined,
      }),
  });

  const all = useMemo(
    () => resolveProperties(q.data?.properties),
    [q.data?.properties],
  );
  const filtered = useMemo(
    () =>
      all.filter((p) => {
        const needle = city.trim().toLowerCase();
        if (
          needle &&
          !`${p.city ?? ""} ${p.address ?? ""} ${p.title}`
            .toLowerCase()
            .includes(needle)
        )
          return false;
        if (guests && p.maxGuests < guests) return false;
        if (
          checkIn &&
          checkOut &&
          !isRangeAvailable(checkIn, checkOut, p.blockedRanges).available
        )
          return false;
        if (selectedAmenities.length) {
          const slugs = new Set(p.amenities.map((a) => a.amenity.slug));
          if (!selectedAmenities.every((s) => slugs.has(s))) return false;
        }
        return true;
      }),
    [all, city, guests, checkIn, checkOut, selectedAmenities],
  );

  const toggle = (slug: string) =>
    setSelectedAmenities((p) =>
      p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug],
    );

  return (
    <>
      <div className="sticky top-20 z-30 border-b border-black/5 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-400 items-center gap-2 overflow-x-auto px-4 py-3">
          {amenitiesQ.isLoading
            ? Array.from({ length: 12 }, (_, i) => (
                <Skeleton key={i} className="h-9 w-28 shrink-0 rounded-full" />
              ))
            : (amenitiesQ.data ?? []).map((am) => {
                const Icon = amenityIcon(am.icon);
                const active = selectedAmenities.includes(am.slug);
                return (
                  <button
                    key={am.id}
                    type="button"
                    onClick={() => toggle(am.slug)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-black/10 bg-white text-black/75 hover:border-black/30",
                    )}>
                    <Icon size={15} />
                    {am.name}
                  </button>
                );
              })}
          {amenitiesQ.isError && (
            <Text className="text-sm">Couldn’t load filters.</Text>
          )}
          {selectedAmenities.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAmenities([])}
              className="shrink-0 px-2 text-sm font-semibold text-brand underline">
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-full lg:grid-cols-[minmax(0,1fr)_minmax(0,44%)]">
        <aside className="relative isolate z-0 order-1 h-[40vh] lg:sticky lg:top-33 lg:order-2 lg:h-[calc(100dvh-8.25rem)]">
          <StaysMap
            items={filtered}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={setSelectedId}
          />
        </aside>

        <section className="order-2 px-4 py-6 lg:order-1 lg:px-6">
          <p className="mb-5 text-sm font-medium text-black/65">
            {q.isLoading
              ? "Searching…"
              : `${filtered.length} stay${filtered.length === 1 ? "" : "s"}${city ? ` in ${city}` : " in Abuja"}`}
          </p>
          {q.isLoading ? (
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-70 rounded-3xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-black/5">
              <Text className="font-medium">
                No apartments match those filters. Try fewer amenities or
                different dates.
              </Text>
            </div>
          ) : (
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    "rounded-3xl transition",
                    selectedId === p.id && "ring-2 ring-brand/60",
                  )}>
                  <StayCard s={toStay(p)} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default function StaysPage() {
  return (
    <Suspense>
      <StaysContent />
    </Suspense>
  );
}
