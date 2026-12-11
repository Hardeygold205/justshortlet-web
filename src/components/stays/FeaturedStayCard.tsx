"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { ROUTES } from "@/constants/routes";
import { naira } from "@/lib/utils";
import type { PropertyWithGeo } from "@/constants/stays-data";

export interface FeaturedLocationCardItem {
  id: string;
  area: string;
  headline: string;
  image?: string;
  price?: number;
  rating?: number;
  badge?: string;
}

const HEADLINE_PREFIXES = [
  "Home in",
  "Stay in",
  "Apartment in",
  "Penthouse in",
  "Suite in",
  "Loft in",
];

export function toFeaturedCards(
  properties: PropertyWithGeo[],
): FeaturedLocationCardItem[] {
  const seenAreas = new Set<string>();
  const cards: FeaturedLocationCardItem[] = [];

  for (const prop of properties) {
    const area = prop.city?.trim() || "Abuja";
    const key = area.toLowerCase();
    if (seenAreas.has(key)) continue;
    seenAreas.add(key);

    const idx = cards.length;
    const prefix = HEADLINE_PREFIXES[idx % HEADLINE_PREFIXES.length];
    const cover =
      prop.images.find((i) => i.isCover)?.upload?.url ??
      prop.images[0]?.upload?.url;

    cards.push({
      id: prop.id,
      area,
      headline: `${prefix} ${area}`,
      image: cover,
      price: Number(prop.pricePerNight),
      rating: prop.rating,
      badge: prop.tag,
    });
  }

  return cards;
}

export function FeaturedStayCard({ item }: { item: FeaturedLocationCardItem }) {
  const href = `${ROUTES.stays}?city=${encodeURIComponent(item.area)}`;

  return (
    <Link href={href} className="group block w-full min-w-0">
      <article className="space-y-2">
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-sand ring-1 ring-black/5">
          {item.image && (
            <img
              src={item.image}
              alt={item.headline}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}
          {item.badge && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink shadow-2xs">
              {item.badge}
            </span>
          )}
        </div>

        <div className="px-0.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold text-ink group-hover:underline">
              {item.headline}
            </h3>
            {item.rating && (
              <span className="flex shrink-0 items-center gap-0.5 text-xs font-medium text-ink">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                {item.rating}
              </span>
            )}
          </div>
          {typeof item.price === "number" && item.price > 0 && (
            <p className="text-xs text-black/60">
              From{" "}
              <span className="font-semibold text-ink">
                {naira(item.price)}
              </span>{" "}
              / night
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}

export function FeaturedStaySkeleton() {
  return (
    <div className="w-full space-y-2">
      <Skeleton className="aspect-4/3 w-full rounded-2xl" />
      <div className="space-y-1.5 px-0.5">
        <Skeleton className="h-4 w-2/3 rounded-md" />
        <Skeleton className="h-3 w-1/3 rounded-md" />
      </div>
    </div>
  );
}
