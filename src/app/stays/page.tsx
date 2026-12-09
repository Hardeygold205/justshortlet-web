// src/app/stays/page.tsx
"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Sparkles, Star, X } from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { SearchBar } from "@/components/stays/SearchBar";
import { StayCard, toStay } from "@/components/stays/StayCard";
import { Container, Text } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { propertiesApi } from "@/lib/api/services";
import {
  ALL_AMENITIES,
  isRangeAvailable,
  resolveProperties,
  type PropertyWithGeo,
} from "@/constants/stays-data";
import { ROUTES } from "@/constants/routes";
import { cn, coverUrl, naira } from "@/lib/utils";

function StaysContent() {
  const sp = useSearchParams();
  const [city, setCity] = useState(sp.get("city") ?? "");
  const [checkIn, setCheckIn] = useState(sp.get("checkIn") ?? "");
  const [checkOut, setCheckOut] = useState(sp.get("checkOut") ?? "");
  const [guests, setGuests] = useState(
    Number(sp.get("guests") || 0) || undefined,
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["stays-list", city, guests, checkIn, checkOut],
    queryFn: () =>
      propertiesApi.list({
        page: 1,
        limit: 24,
        city: city || undefined,
        guests,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined,
      }),
  });

  const allProperties = useMemo(
    () => resolveProperties(q.data?.properties),
    [q.data?.properties],
  );

  const filtered = useMemo(() => {
    return allProperties.filter((p) => {
      if (city.trim()) {
        const needle = city.trim().toLowerCase();
        const hay =
          `${p.city ?? ""} ${p.address ?? ""} ${p.title}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (guests && p.maxGuests < guests) return false;
      if (checkIn && checkOut) {
        const avail = isRangeAvailable(checkIn, checkOut, p.blockedRanges);
        if (!avail.available) return false;
      }
      if (selectedAmenities.length > 0) {
        const slugs = new Set(p.amenities.map((a) => a.amenity.slug));
        const hasAll = selectedAmenities.every((slug) => slugs.has(slug));
        if (!hasAll) return false;
      }
      return true;
    });
  }, [allProperties, city, guests, checkIn, checkOut, selectedAmenities]);

  const activePreview: PropertyWithGeo | undefined = useMemo(
    () => filtered.find((p) => p.id === selectedPinId) ?? filtered[0],
    [filtered, selectedPinId],
  );

  const toggleAmenity = (slug: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const handleSearchParams = (next: URLSearchParams) => {
    setCity(next.get("city") ?? "");
    setCheckIn(next.get("checkIn") ?? "");
    setCheckOut(next.get("checkOut") ?? "");
    const g = Number(next.get("guests") || 0);
    setGuests(g > 0 ? g : undefined);
  };

  // Normalize lat/lng inside Abuja bounds into percentage map positions
  const pinPosition = (lat: number, lng: number) => {
    const x = Math.min(86, Math.max(14, ((lng - 7.39) / 0.16) * 100));
    const y = Math.min(84, Math.max(16, (1 - (lat - 9.02) / 0.11) * 100));
    return { left: `${x}%`, top: `${y}%` };
  };

  return (
    <>
      {/* TOP AMENITY FILTER BAR */}
      <div className="sticky top-20 z-30 border-b border-black/5 bg-cream/95 py-3 backdrop-blur">
        <Container className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="flex shrink-0 items-center gap-1.5 pr-2 text-xs font-bold uppercase tracking-wide text-black/50">
           
            Amenities
          </span>
          {ALL_AMENITIES.map((am) => {
            const active = selectedAmenities.includes(am.slug);
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => toggleAmenity(am.slug)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  active
                    ? "border-ink bg-ink text-white shadow-xs"
                    : "border-black/10 bg-white text-black/75 hover:border-black/30",
                )}>
                {am.name}
              </button>
            );
          })}
          {selectedAmenities.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAmenities([])}
              className="shrink-0 px-2.5 py-1 text-xs font-semibold text-brand underline">
              Reset
            </button>
          )}
        </Container>
      </div>

      <Container className="py-8">
        <SearchBar
          initialCity={city}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuests={guests ?? 2}
          onSearch={handleSearchParams}
          className="mb-8"
        />

        <div className="mb-4 flex items-center justify-between">
          <Text className="text-sm font-medium text-black/65">
            {filtered.length} verified{" "}
            {filtered.length === 1 ? "stay" : "stays"}
            {city ? ` in ${city}` : " across Abuja"}
          </Text>
        </div>

        {q.isLoading ? (
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="grid gap-6 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-80 rounded-3xl" />
              ))}
            </div>
            <Skeleton className="h-130 rounded-3xl" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white p-14 text-center shadow-xs ring-1 ring-black/5">
            <Text className="text-base font-medium">
              No apartments match those filters yet. Try clearing an amenity or
              adjusting your dates.
            </Text>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
            {/* LEFT: APARTMENTS LIST */}
            <div className="grid gap-6 sm:grid-cols-2">
              {filtered.map((prop) => (
                <div
                  key={prop.id}
                  onMouseEnter={() => setSelectedPinId(prop.id)}
                  className={cn(
                    "rounded-3xl transition",
                    activePreview?.id === prop.id && "ring-2 ring-brand/60",
                  )}>
                  <StayCard s={toStay(prop)} />
                </div>
              ))}
            </div>

            {/* RIGHT: INTERACTIVE MAP + PRICE PINS + PREVIEW CARD */}
            <div className="relative h-140 overflow-hidden rounded-3xl border border-black/10 bg-stone-200 shadow-sm lg:sticky lg:top-36">
              {/* Styled street-grid map background */}
              <div
                className="absolute inset-0 opacity-70"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 25%, #e7e5e4 0, transparent 35%), linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)",
                  backgroundSize: "100% 100%, 36px 36px, 36px 36px",
                }}
              />
              <div className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs">
                Abuja Map · Click a price pin to preview
              </div>

              {filtered.map((prop) => {
                const pos = pinPosition(prop.lat, prop.lng);
                const isSelected = activePreview?.id === prop.id;
                const priceK = `₦${Math.round(Number(prop.pricePerNight) / 1000)}k`;
                const thumb = coverUrl(prop.images);
                return (
                  <button
                    key={prop.id}
                    type="button"
                    style={pos}
                    onClick={() => setSelectedPinId(prop.id)}
                    className={cn(
                      "group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold shadow-md transition",
                      isSelected
                        ? "z-20 scale-110 border-ink bg-ink text-white"
                        : "border-black/10 bg-white text-ink hover:scale-105",
                    )}>
                    {thumb && (
                      <img
                        src={thumb}
                        alt=""
                        className="h-5 w-5 rounded-full object-cover"
                      />
                    )}
                    <span>{priceK}</span>
                  </button>
                );
              })}

              {/* PREVIEW CARD FOR SELECTED APARTMENT */}
              {activePreview && (
                <div className="absolute inset-x-4 bottom-4 z-20 rounded-2xl border border-black/10 bg-white p-3 shadow-xl">
                  <div className="flex items-center gap-3.5">
                    {coverUrl(activePreview.images) && (
                      <img
                        src={coverUrl(activePreview.images)!}
                        alt={activePreview.title}
                        className="h-20 w-24 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={ROUTES.stay(activePreview.id)}
                          className="truncate text-sm font-bold text-ink hover:underline">
                          {activePreview.title}
                        </Link>
                        <button
                          type="button"
                          aria-label="Dismiss preview"
                          onClick={() => setSelectedPinId(null)}
                          className="rounded-full p-1 text-black/45 hover:bg-sand">
                          <X size={14} />
                        </button>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-black/60">
                        <MapPin size={12} />
                        {activePreview.city ?? "Abuja"}
                        {activePreview.rating && (
                          <span className="ml-2 inline-flex items-center gap-0.5 font-semibold text-ink">
                            <Star
                              size={12}
                              className="fill-amber-400 text-amber-400"
                            />
                            {activePreview.rating}
                          </span>
                        )}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-extrabold">
                          {naira(activePreview.pricePerNight)}
                          <span className="font-normal text-xs text-black/50">
                            {" "}
                            / night
                          </span>
                        </span>
                        <Link
                          href={ROUTES.stay(activePreview.id)}
                          className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95">
                          View details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </>
  );
}

export default function StaysPage() {
  return (
    <>
      <PageHeader
        eyebrow="Explore"
        title="Find your stay"
        text="Verified apartments across Abuja."
      />
      <Suspense>
        <StaysContent />
      </Suspense>
    </>
  );
}
