"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bath,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import { cn, coverUrl, naira } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import type { StayCard as Stay } from "@/constants/dummy";
import type { Property } from "@/types/api";

export type StayCardData = Omit<Stay, "image"> & {
  image?: string;
  images?: string[];
};

export const toStay = (p: Property): StayCardData => {
  const orderedImages = [
    ...p.images.filter((i) => i.isCover),
    ...p.images.filter((i) => !i.isCover),
  ]
    .map((i) => i.upload?.url)
    .filter((u): u is string => Boolean(u));

  return {
    id: p.id,
    title: p.title,
    area: p.city ?? p.state ?? "Abuja",
    price: Number(p.pricePerNight),
    beds: p.bedrooms,
    baths: p.bathrooms,
    guests: p.maxGuests,
    image: coverUrl(p.images),
    images: orderedImages,
    tag: p.instantBooking ? "Instant book" : undefined,
    href: ROUTES.stay(p.id),
  };
};

export function StayCard({ s }: { s: StayCardData }) {
  const slides =
    s.images && s.images.length > 0 ? s.images : s.image ? [s.image] : [];

  const [index, setIndex] = useState(0);
  const total = slides.length;
  const currentIndex = total > 0 ? index % total : 0;

  const goPrev = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (total <= 1) return;
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (total <= 1) return;
    setIndex((prev) => (prev + 1) % total);
  };

  const goToSlide = (e: React.MouseEvent<HTMLButtonElement>, i: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIndex(i);
  };

  const body = (
    <article className="group h-full overflow-hidden rounded-2xl shadow-2xs ring-1 ring-black/6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-16/11 overflow-hidden bg-linear-to-br from-sand to-stone-200">
        {total > 0 && (
          <div
            className="flex h-full w-full transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
            {slides.map((src, i) => (
              <img
                key={`${src}-${i}`}
                src={src}
                alt={`${s.title} photo ${i + 1}`}
                loading="lazy"
                className="h-full w-full shrink-0 object-cover"
              />
            ))}
          </div>
        )}

        {s.tag && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink shadow-2xs">
            {s.tag}
          </span>
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={goPrev}
              className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-90 shadow-xs transition hover:scale-105 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100">
              <ChevronLeft size={15} />
            </button>

            <button
              type="button"
              aria-label="Next photo"
              onClick={goNext}
              className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-90 shadow-xs transition hover:scale-105 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100">
              <ChevronRight size={15} />
            </button>

            <div
              role="tablist"
              aria-label="Photo pagination"
              className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-2xs">
              {slides.map((_, i) => {
                const active = i === currentIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Photo ${i + 1} of ${total}`}
                    onClick={(e) => goToSlide(e, i)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      active
                        ? "w-3 bg-white"
                        : "w-1.5 bg-white/60 hover:bg-white/85",
                    )}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="space-y-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-bold text-ink">{s.title}</h3>
          {s.rating && (
            <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {s.rating}
            </span>
          )}
        </div>

        <p className="flex items-center gap-1 text-xs text-black/55">
          <MapPin size={12} />
          <span className="truncate">{s.area}, Abuja</span>
        </p>

        <div className="flex flex-wrap gap-3 text-[11px] text-black/60">
          <span className="flex items-center gap-1">
            <BedDouble size={12} />
            {s.beds} bed
          </span>
          <span className="flex items-center gap-1">
            <Bath size={12} />
            {s.baths} bath
          </span>
          <span className="flex items-center gap-1">
            <Users size={12} />
            {s.guests} guests
          </span>
        </div>

        <p className="border-t border-black/5 pt-2 text-xs">
          <span className="text-sm font-extrabold text-ink">
            {naira(s.price)}
          </span>
          <span className="text-black/50"> / night</span>
        </p>
      </div>
    </article>
  );

  return s.href ? (
    <Link href={s.href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}
