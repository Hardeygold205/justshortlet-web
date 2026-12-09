"use client";

import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertCircle,
  Bath,
  BedDouble,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Container, Heading, Text } from "@/components/ui/Typography";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { Avatar } from "@/components/ui/Avatar";
import { bookingsApi, propertiesApi } from "@/lib/api/services";
import {
  DUMMY_PROPERTIES,
  isRangeAvailable,
  type PropertyWithGeo,
} from "@/constants/stays-data";
import { bookingSchema } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { fullName, naira } from "@/lib/utils";
import type { z } from "zod";

type V = z.input<typeof bookingSchema>;

export default function StayDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthed } = useAuth();
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);

  const dummyMatch = useMemo(
    () => DUMMY_PROPERTIES.find((d) => d.id === id),
    [id],
  );

  const {
    data: remoteProperty,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["stay", id],
    queryFn: () => propertiesApi.one(id),
    retry: false,
  });

  const p: PropertyWithGeo | undefined = useMemo(() => {
    if (remoteProperty) {
      return {
        ...remoteProperty,
        lat: dummyMatch?.lat ?? 9.0579,
        lng: dummyMatch?.lng ?? 7.4951,
        blockedRanges: dummyMatch?.blockedRanges ?? [],
      };
    }
    return dummyMatch;
  }, [remoteProperty, dummyMatch]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<V>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { guests: 1 },
  });

  const [ci, co] = [watch("checkIn"), watch("checkOut")];
  const isDummyOnly = !remoteProperty && Boolean(dummyMatch);

  // Live backend calendar check when dates are chosen on a real property
  const calendarQuery = useQuery({
    queryKey: ["stay-calendar", id, ci, co],
    queryFn: () => propertiesApi.calendar(id, { from: ci, to: co }),
    enabled: Boolean(!isDummyOnly && ci && co && co > ci),
    retry: false,
  });

  const nights =
    ci && co
      ? Math.max(0, Math.round((+new Date(co) - +new Date(ci)) / 86400000))
      : 0;

  const availability = useMemo(() => {
    if (!ci || !co) {
      return { checked: false, available: true, reason: "" };
    }
    const localCheck = isRangeAvailable(ci, co, p?.blockedRanges);
    if (!localCheck.available) {
      return { checked: true, available: false, reason: localCheck.reason };
    }
    if (p && nights > 0 && nights < p.minNights) {
      return {
        checked: true,
        available: false,
        reason: `Minimum stay for this apartment is ${p.minNights} night${p.minNights === 1 ? "" : "s"}.`,
      };
    }
    const cal = calendarQuery.data as
      | { available?: boolean; blockedDates?: string[] }
      | undefined;
    if (cal && cal.available === false) {
      return {
        checked: true,
        available: false,
        reason: "Selected dates conflict with an existing reservation.",
      };
    }
    if (cal && Array.isArray(cal.blockedDates) && cal.blockedDates.length > 0) {
      return {
        checked: true,
        available: false,
        reason: "One or more nights in your range are unavailable.",
      };
    }
    return {
      checked: true,
      available: true,
      reason: `Available for ${nights} night${nights === 1 ? "" : "s"}`,
    };
  }, [ci, co, nights, p, calendarQuery.data]);

  const book = useMutation({
    mutationFn: async (v: V) => {
      if (isDummyOnly) {
        // Preview confirmation flow when testing with dummy listings before backend seeding
        await new Promise((r) => setTimeout(r, 500));
        return { id: `preview-${Date.now()}`, status: "CONFIRMED" as const };
      }
      return bookingsApi.create({
        propertyId: id,
        checkIn: v.checkIn,
        checkOut: v.checkOut,
        guests: Number(v.guests),
        guestNote: v.guestNote || undefined,
      });
    },
    onSuccess: (b) => {
      toast.success(
        isDummyOnly
          ? "Demo reservation created! Publish a real listing to process live bookings."
          : b.status === "CONFIRMED"
            ? "Booking confirmed!"
            : "Request sent to the host",
      );
      if (!isDummyOnly) {
        router.push(ROUTES.bookings);
      }
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading && !dummyMatch) {
    return (
      <Container className="py-10">
        <Skeleton className="h-96 rounded-3xl" />
      </Container>
    );
  }

  if ((error && !dummyMatch) || !p) {
    return (
      <Container className="py-24 text-center">
        <Text>We couldn’t find this stay.</Text>
      </Container>
    );
  }

  const imgs = p.images.map((i) => i.upload?.url).filter(Boolean) as string[];
  const subtotal = nights * Number(p.pricePerNight);
  const cleaning = Number(p.cleaningFee ?? 0);
  const estimatedTotal = subtotal + cleaning;

  return (
    <Container className="py-10">
      {/* GALLERY GRID */}
      <div className="relative mb-8 grid gap-2 overflow-hidden rounded-3xl md:h-105 md:grid-cols-[2fr_1fr] md:grid-rows-2">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => imgs[i] && setGalleryIndex(i)}
            className={`group relative overflow-hidden bg-linear-to-br from-sand to-stone-300 text-left ${
              i === 0 ? "h-72 md:row-span-2 md:h-auto" : "h-40 md:h-auto"
            }`}>
            {imgs[i] && (
              <img
                src={imgs[i]}
                alt={`${p.title} photo ${i + 1}`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
          </button>
        ))}

        {imgs.length > 0 && (
          <button
            type="button"
            onClick={() => setGalleryIndex(0)}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-black/15 bg-white/95 px-4 py-2 text-xs font-semibold text-ink shadow-md transition hover:bg-white">
            <Images size={15} />
            Show all {imgs.length} photos
          </button>
        )}
      </div>

      {/* FULLSCREEN LIGHTBOX */}
      {galleryIndex !== null && imgs.length > 0 && (
        <div className="fixed inset-0 z-70 flex flex-col bg-black/95 p-4 text-white">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between py-2">
            <span className="text-sm font-medium text-white/80">
              {galleryIndex + 1} / {imgs.length} · {p.title}
            </span>
            <button
              type="button"
              onClick={() => setGalleryIndex(null)}
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/20">
              <X size={15} />
              Close
            </button>
          </div>
          <div className="relative mx-auto flex flex-1 items-center justify-center overflow-hidden">
            <img
              src={imgs[galleryIndex]}
              alt=""
              className="max-h-[78vh] max-w-[90vw] rounded-2xl object-contain"
            />
            {imgs.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setGalleryIndex(
                      (galleryIndex - 1 + imgs.length) % imgs.length,
                    )
                  }
                  className="absolute left-3 rounded-full bg-white/15 p-3 hover:bg-white/30">
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setGalleryIndex((galleryIndex + 1) % imgs.length)
                  }
                  className="absolute right-3 rounded-full bg-white/15 p-3 hover:bg-white/30">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        {/* LEFT COLUMN: DETAILS */}
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">
                {p.type}
              </span>
              {p.instantBooking && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  Instant booking
                </span>
              )}
            </div>

            <Heading as="h1" className="mt-3 text-3xl md:text-4xl">
              {p.title}
            </Heading>
            <Text className="mt-2 flex items-center gap-1.5">
              <MapPin size={15} className="text-brand" />
              {[p.address, p.city, p.state].filter(Boolean).join(", ")}
            </Text>

            <div className="mt-4 flex flex-wrap gap-5 text-sm">
              <span className="flex items-center gap-1.5">
                <BedDouble size={16} />
                {p.bedrooms} bedroom{p.bedrooms === 1 ? "" : "s"}
              </span>
              <span className="flex items-center gap-1.5">
                <Bath size={16} />
                {p.bathrooms} bath{p.bathrooms === 1 ? "" : "s"}
              </span>
              <span className="flex items-center gap-1.5">
                <Users size={16} />
                Up to {p.maxGuests} guest{p.maxGuests === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white p-4">
            <Avatar
              src={p.host.profile?.avatarUrl}
              name={fullName(p.host.profile, "Host")}
              size={44}
            />
            <div>
              <p className="font-semibold">
                Hosted by {fullName(p.host.profile, "your host")}
              </p>
              <p className="text-xs text-black/55">
                Check-in {p.checkInTime} · Check-out {p.checkOutTime} ·{" "}
                {p.cancellationPolicy} cancellation
              </p>
            </div>
          </div>

          {p.description && (
            <div>
              <Heading as="h3">About this stay</Heading>
              <Text className="mt-2 whitespace-pre-line">{p.description}</Text>
            </div>
          )}

          {p.amenities.length > 0 && (
            <div>
              <Heading as="h3">What this place offers</Heading>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {p.amenities.map((a) => (
                  <li
                    key={a.amenity.id}
                    className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-black/5">
                    <Check size={16} className="text-brand" />
                    {a.amenity.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {p.houseRules.length > 0 && (
            <div>
              <Heading as="h3">House rules</Heading>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-black/70">
                {p.houseRules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: AVAILABILITY & RESERVATION WIDGET */}
        <Card className="h-fit lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between">
            <p>
              <span className="text-2xl font-extrabold">
                {naira(p.pricePerNight)}
              </span>
              <span className="text-sm text-black/50"> / night</span>
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-black/55">
              <ShieldCheck size={14} className="text-brand" />
              Verified stay
            </span>
          </div>

          <form
            className="mt-5 space-y-3"
            onSubmit={handleSubmit((v) => {
              if (!availability.available) {
                toast.error(
                  availability.reason || "Selected dates are unavailable.",
                );
                return;
              }
              if (!isAuthed && !isDummyOnly) {
                router.push(`${ROUTES.signin}?next=${ROUTES.stay(id)}`);
                return;
              }
              book.mutate(v);
            })}>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Check-in"
                type="date"
                error={errors.checkIn?.message}
                {...register("checkIn")}
              />
              <Input
                label="Check-out"
                type="date"
                error={errors.checkOut?.message}
                {...register("checkOut")}
              />
            </div>

            {/* LIVE AVAILABILITY STATUS */}
            {availability.checked && (
              <div
                className={`flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${
                  calendarQuery.isFetching
                    ? "bg-sand text-black/70"
                    : availability.available
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-red-50 text-red-700"
                }`}>
                {calendarQuery.isFetching ? (
                  <>
                    <CalendarCheck2 size={15} className="mt-0.5 shrink-0" />
                    <span>Checking calendar availability…</span>
                  </>
                ) : availability.available ? (
                  <>
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    <span>{availability.reason}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span>{availability.reason}</span>
                  </>
                )}
              </div>
            )}

            <Input
              label={`Guests (max ${p.maxGuests})`}
              type="number"
              min={1}
              max={p.maxGuests}
              error={errors.guests?.message}
              {...register("guests")}
            />
            <Input label="Note to host (optional)" {...register("guestNote")} />

            {nights > 0 && (
              <div className="space-y-1.5 border-t border-black/5 pt-3 text-sm">
                <div className="flex justify-between">
                  <span>
                    {naira(p.pricePerNight)} × {nights} night
                    {nights === 1 ? "" : "s"}
                  </span>
                  <span>{naira(subtotal)}</span>
                </div>
                {cleaning > 0 && (
                  <div className="flex justify-between">
                    <span>Cleaning fee</span>
                    <span>{naira(cleaning)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-black/5 pt-2 font-bold">
                  <span>Estimated total</span>
                  <span>{naira(estimatedTotal)}</span>
                </div>
                <p className="text-xs text-black/50">
                  Service fee is calculated at checkout.
                </p>
              </div>
            )}

            <Button
              full
              loading={book.isPending}
              disabled={availability.checked && !availability.available}>
              {isAuthed || isDummyOnly
                ? p.instantBooking
                  ? "Reserve now"
                  : "Request to reserve"
                : "Sign in to reserve"}
            </Button>
          </form>
        </Card>
      </div>
    </Container>
  );
}
