"use client";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container, Heading } from "@/components/ui/Typography";
import { DUMMY_HERO } from "@/constants/dummy";
import { ROUTES } from "@/constants/routes";

export function Hero() {
  const router = useRouter();
  const go = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams();
    ["city", "checkIn", "guests"].forEach(
      (k) => f.get(k) && q.set(k, String(f.get(k))),
    );
    router.push(`${ROUTES.stays}?${q}`);
  };
  const cell = "flex items-center gap-3 rounded-2xl px-4 py-2 hover:bg-cream";
  const lbl =
    "block text-[11px] font-bold uppercase tracking-wide text-black/45";
  const inp = "w-full bg-transparent text-sm font-medium outline-none";

  return (
    <section className="relative isolate overflow-hidden">
      <img
        src={DUMMY_HERO}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-black/45 to-cream" />
      <Container className="pb-28 pt-24 text-white md:pt-32">
        <Heading as="h1" variant="display" className="max-w-3xl">
          Stay like you live here, wherever you land in Abuja.
        </Heading>
        <p className="mt-8 max-w-xl text-lg text-white/80">
          Fully-furnished apartments, hand-checked by us, with clear pricing and
          instant booking.
        </p>
        <form
          onSubmit={go}
          className="mt-20 grid gap-2 rounded-3xl bg-white p-3 text-ink shadow-2xl md:grid-cols-[1.4fr_1fr_1fr_auto]">
          <label className={cell}>
            <MapPin size={18} className="text-brand" />
            <span className="w-full">
              <span className={lbl}>Where</span>
              <input
                name="city"
                placeholder="Maitama, Wuse 2, Jabi…"
                className={inp}
              />
            </span>
          </label>
          <label className={cell}>
            <CalendarDays size={18} className="text-brand" />
            <span className="w-full">
              <span className={lbl}>Check-in</span>
              <input name="checkIn" type="date" className={inp} />
            </span>
          </label>
          <label className={cell}>
            <Users size={18} className="text-brand" />
            <span className="w-full">
              <span className={lbl}>Guests</span>
              <input
                name="guests"
                type="number"
                min={1}
                defaultValue={2}
                className={inp}
              />
            </span>
          </label>
          <Button size="lg">
            <Search size={16} />
            Search
          </Button>
        </form>
      </Container>
    </section>
  );
}
