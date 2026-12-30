"use client";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FeaturedStayCard,
  FeaturedStaySkeleton,
  toFeaturedCards,
} from "@/components/stays/FeaturedStayCard";
import { StayRow } from "@/components/stays/StayRow";
import {
  resolveProperties,
  type PropertyWithGeo,
} from "@/constants/stays-data";
import { propertiesApi } from "@/lib/api/services";
import { ROUTES } from "@/constants/routes";
import { coverUrl } from "@/lib/utils";

const TITLES = [
  (c: string) => `Popular homes in ${c}`,
  (c: string) => `Check out homes in ${c}`,
  (c: string) => `Places to stay in ${c}`,
  (c: string) => `Top picks in ${c}`,
  (c: string) => `Guest favourites in ${c}`,
];
const MAX_AREA_ROWS = 4;
const CARD_W = "w-44 shrink-0 snap-start sm:w-52 lg:w-[calc((100%-5rem)/6)]";

type Row = {
  key: string;
  title: string;
  href: string;
  items: PropertyWithGeo[];
};

export function FeaturedStays() {
  const q = useQuery({
    queryKey: ["stays", "featured"],
    queryFn: () => propertiesApi.list({ limit: 48 }),
  });

  const rows = useMemo<Row[]>(() => {
    const all = resolveProperties(q.data?.properties);
    const byCity = new Map<string, PropertyWithGeo[]>();
    for (const p of all)
      byCity.set(p.city ?? "Abuja", [
        ...(byCity.get(p.city ?? "Abuja") ?? []),
        p,
      ]);

    const groups = [...byCity.entries()];
    const big = groups
      .filter(([, l]) => l.length >= 4)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, MAX_AREA_ROWS);
    const rest = groups
      .filter(([c]) => !big.some(([b]) => b === c))
      .flatMap(([, l]) => l);

    const out: Row[] = big.map(([city, items], i) => ({
      key: city,
      title: TITLES[i % TITLES.length](city),
      href: `${ROUTES.stays}?city=${encodeURIComponent(city)}`,
      items,
    }));
    if (rest.length)
      out.push({
        key: "more",
        title: "Explore more neighbourhoods",
        href: ROUTES.stays,
        items: rest,
      });
    return out;
  }, [q.data?.properties]);

  return (
    <section id="stays" className="mx-auto w-full max-w-7xl px-4 py-10">
      {q.isLoading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={CARD_W}>
              <FeaturedStaySkeleton />
            </div>
          ))}
        </div>
      ) : (
        rows.map((row) => (
          <StayRow
            key={row.key}
            title={row.title}
            href={row.href}
            previews={row.items.slice(0, 2).map((p) => coverUrl(p.images))}>
            {toFeaturedCards(row.items).map((item) => (
              <div key={item.id} className={CARD_W}>
                <FeaturedStayCard item={item} />
              </div>
            ))}
          </StayRow>
        ))
      )}
    </section>
  );
}
