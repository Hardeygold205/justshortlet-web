"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bath, BedDouble, Check, Users } from "lucide-react";
import { Container, Heading, Text } from "@/components/ui/Typography";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { Avatar } from "@/components/ui/Avatar";
import { bookingsApi, propertiesApi } from "@/lib/api/services";
import { bookingSchema } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { fullName, naira } from "@/lib/utils";
import type { z } from "zod";

type V = z.input<typeof bookingSchema>;

export default function StayDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthed } = useAuth();
  const { data: p, isLoading, error } = useQuery({ queryKey: ["stay", id], queryFn: () => propertiesApi.one(id) });
  const { register, handleSubmit, watch, formState: { errors } } = useForm<V>({ resolver: zodResolver(bookingSchema), defaultValues: { guests: 1 } });
  const [ci, co] = [watch("checkIn"), watch("checkOut")];
  const nights = ci && co ? Math.max(0, Math.round((+new Date(co) - +new Date(ci)) / 86400000)) : 0;
  const book = useMutation({
    mutationFn: (v: V) => bookingsApi.create({ propertyId: id, checkIn: v.checkIn, checkOut: v.checkOut, guests: Number(v.guests), guestNote: v.guestNote || undefined }),
    onSuccess: (b) => { toast.success(b.status === "CONFIRMED" ? "Booking confirmed!" : "Request sent to the host"); router.push(ROUTES.bookings); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <Container className="py-10"><Skeleton className="h-96" /></Container>;
  if (error || !p) return <Container className="py-24 text-center"><Text>We couldn’t find this stay.</Text></Container>;
  const imgs = p.images.map((i) => i.upload?.url).filter(Boolean) as string[];
  const subtotal = nights * Number(p.pricePerNight);
  return (
    <Container className="py-10">
      <div className="mb-8 grid gap-2 overflow-hidden rounded-3xl md:grid-cols-[2fr_1fr] md:grid-rows-2 md:h-[420px]">
        {[0, 1, 2].map((i) => <div key={i} className={`bg-gradient-to-br from-sand to-stone-300 ${i === 0 ? "md:row-span-2 h-72 md:h-auto" : "h-40 md:h-auto"}`}>{/* eslint-disable-next-line @next/next/no-img-element */}{imgs[i] && <img src={imgs[i]} alt="" className="h-full w-full object-cover" />}</div>)}
      </div>
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          <div><Heading as="h1" className="text-3xl md:text-4xl">{p.title}</Heading><Text className="mt-2">{[p.address, p.city, p.state].filter(Boolean).join(", ")}</Text>
            <div className="mt-4 flex flex-wrap gap-5 text-sm"><span className="flex items-center gap-1.5"><BedDouble size={16} />{p.bedrooms} bedrooms</span><span className="flex items-center gap-1.5"><Bath size={16} />{p.bathrooms} baths</span><span className="flex items-center gap-1.5"><Users size={16} />{p.maxGuests} guests</span></div></div>
          <div className="flex items-center gap-3"><Avatar src={p.host.profile?.avatarUrl} name={fullName(p.host.profile, "Host")} size={44} /><div><p className="font-semibold">Hosted by {fullName(p.host.profile, "your host")}</p><p className="text-xs text-black/50">Check-in {p.checkInTime} · Check-out {p.checkOutTime}</p></div></div>
          {p.description && <div><Heading as="h3">About this stay</Heading><Text className="mt-2 whitespace-pre-line">{p.description}</Text></div>}
          {p.amenities.length > 0 && <div><Heading as="h3">Amenities</Heading><ul className="mt-3 grid gap-2 sm:grid-cols-2">{p.amenities.map((a) => <li key={a.amenity.id} className="flex items-center gap-2 text-sm"><Check size={16} className="text-brand" />{a.amenity.name}</li>)}</ul></div>}
          {p.houseRules.length > 0 && <div><Heading as="h3">House rules</Heading><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-black/70">{p.houseRules.map((r) => <li key={r}>{r}</li>)}</ul></div>}
        </div>
        <Card className="h-fit lg:sticky lg:top-24">
          <p><span className="text-2xl font-extrabold">{naira(p.pricePerNight)}</span><span className="text-sm text-black/50"> / night</span></p>
          <form className="mt-5 space-y-3" onSubmit={handleSubmit((v) => (isAuthed ? book.mutate(v) : router.push(`${ROUTES.signin}?next=${ROUTES.stay(id)}`)))}>
            <div className="grid grid-cols-2 gap-3"><Input label="Check-in" type="date" error={errors.checkIn?.message} {...register("checkIn")} /><Input label="Check-out" type="date" error={errors.checkOut?.message} {...register("checkOut")} /></div>
            <Input label="Guests" type="number" min={1} max={p.maxGuests} error={errors.guests?.message} {...register("guests")} />
            <Input label="Note to host (optional)" {...register("guestNote")} />
            {nights > 0 && <div className="space-y-1 border-t border-black/5 pt-3 text-sm"><div className="flex justify-between"><span>{naira(p.pricePerNight)} × {nights} nights</span><span>{naira(subtotal)}</span></div>{p.cleaningFee ? <div className="flex justify-between"><span>Cleaning fee</span><span>{naira(p.cleaningFee)}</span></div> : null}<p className="text-xs text-black/50">Service fee is added at checkout.</p></div>}
            <Button full loading={book.isPending}>{isAuthed ? (p.instantBooking ? "Book now" : "Request to book") : "Sign in to book"}</Button>
          </form>
        </Card>
      </div>
    </Container>
  );
}
