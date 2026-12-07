import Link from "next/link";
import { Bath, BedDouble, MapPin, Star, Users } from "lucide-react";
import { coverUrl, naira } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import type { StayCard as Stay } from "@/constants/dummy";
import type { Property } from "@/types/api";

export const toStay = (p: Property): Stay => ({
  id: p.id, title: p.title, area: p.city ?? p.state ?? "Abuja", price: Number(p.pricePerNight), beds: p.bedrooms, baths: p.bathrooms,
  guests: p.maxGuests, image: coverUrl(p.images), tag: p.instantBooking ? "Instant book" : undefined, href: ROUTES.stay(p.id),
});

export function StayCard({ s }: { s: Stay }) {
  const body = (
    <article className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-sand to-stone-300">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {s.image && <img src={s.image} alt={s.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        {s.tag && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold">{s.tag}</span>}
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold leading-snug">{s.title}</h3>
          {s.rating && <span className="flex shrink-0 items-center gap-1 text-sm font-semibold"><Star size={14} className="fill-amber-400 text-amber-400" />{s.rating}</span>}
        </div>
        <p className="flex items-center gap-1 text-sm text-black/55"><MapPin size={14} />{s.area}, Abuja</p>
        <div className="flex gap-4 text-xs text-black/60">
          <span className="flex items-center gap-1"><BedDouble size={14} />{s.beds} bed</span><span className="flex items-center gap-1"><Bath size={14} />{s.baths} bath</span><span className="flex items-center gap-1"><Users size={14} />{s.guests} guests</span>
        </div>
        <p className="border-t border-black/5 pt-3"><span className="text-lg font-extrabold">{naira(s.price)}</span><span className="text-sm text-black/50"> / night</span></p>
      </div>
    </article>
  );
  return s.href ? <Link href={s.href}>{body}</Link> : body;
}
