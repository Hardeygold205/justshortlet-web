"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import Link from "next/link";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { MapPin, Star, X } from "lucide-react";
import type { PropertyWithGeo } from "@/constants/stays-data";
import { ROUTES } from "@/constants/routes";
import { coverUrl, naira } from "@/lib/utils";
import { CARTO_API_KEY } from "@/lib/api/client";

const label = (n: number) =>
  n >= 1_000_000
    ? `₦${(n / 1_000_000).toFixed(1)}m`
    : `₦${Math.round(n / 1000)}k`;
const icons = new Map<string, L.DivIcon>();
const pin = (text: string, active: boolean) => {
  const k = `${text}|${active}`;
  if (!icons.has(k))
    icons.set(
      k,
      L.divIcon({
        className: "jsl-pin-wrap",
        html: `<span class="jsl-pin${active ? " is-active" : ""}">${text}</span>`,
        iconSize: [0, 0],
      }),
    );
  return icons.get(k)!;
};

function FitBounds({ items }: { items: PropertyWithGeo[] }) {
  const map = useMap();
  const key = items.map((i) => i.id).join(",");
  useEffect(() => {
    if (!items.length) return;
    if (items.length === 1) map.setView([items[0].lat, items[0].lng], 15);
    else
      map.fitBounds(
        L.latLngBounds(items.map((i) => [i.lat, i.lng] as [number, number])),
        { padding: [56, 56], maxZoom: 15 },
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function Panner({ item }: { item?: PropertyWithGeo }) {
  const map = useMap();
  useEffect(() => {
    if (item) map.panTo([item.lat, item.lng], { animate: true });
  }, [item, map]);
  return null;
}

function ClearOnMapClick({ onClear }: { onClear: () => void }) {
  useMapEvents({ click: onClear });
  return null;
}

type Props = {
  items: PropertyWithGeo[];
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string | null) => void;
};

export default function StaysMap({
  items,
  selectedId,
  hoveredId,
  onSelect,
}: Props) {
  const selected = useMemo(
    () => items.find((i) => i.id === selectedId),
    [items, selectedId],
  );
  const cover = selected ? coverUrl(selected.images) : undefined;

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[9.0579, 7.4951]}
        zoom={12}
        scrollWheelZoom
        className="h-full w-full"
        zoomControl>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`}
        />
        <FitBounds items={items} />
        <Panner item={selected} />
        <ClearOnMapClick onClear={() => onSelect(null)} />
        {items.map((p) => {
          const active = p.id === selectedId || p.id === hoveredId;
          return (
            <Marker
              key={p.id}
              position={[p.lat, p.lng]}
              icon={pin(label(Number(p.pricePerNight)), active)}
              zIndexOffset={active ? 1000 : 0}
              eventHandlers={{
                click: (e) => {
                  e.originalEvent.stopPropagation();
                  onSelect(p.id);
                },
              }}
            />
          );
        })}
      </MapContainer>

      {selected && (
        <div className="absolute inset-x-3 bottom-3 z-1000 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 sm:right-auto sm:w-80">
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => onSelect(null)}
            className="absolute right-2 top-2 z-10 rounded-full bg-white/95 p-1.5 shadow hover:bg-white">
            <X size={14} />
          </button>
          <Link href={ROUTES.stay(selected.id)} className="block">
            <div className="aspect-16/10 bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {cover && (
                <img
                  src={cover}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="space-y-1 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate font-bold">{selected.title}</p>
                {selected.rating && (
                  <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    {selected.rating}
                  </span>
                )}
              </div>
              <p className="flex items-center gap-1 text-xs text-black/55">
                <MapPin size={12} />
                {selected.city ?? "Abuja"} · {selected.bedrooms} bed · up to{" "}
                {selected.maxGuests} guests
              </p>
              <p className="pt-1">
                <span className="font-extrabold">
                  {naira(selected.pricePerNight)}
                </span>
                <span className="text-xs text-black/50"> / night</span>
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
