"use client";

import { Container, Heading } from "@/components/ui/Typography";
import { SearchBar } from "@/components/stays/SearchBar";
import { DUMMY_HERO } from "@/constants/dummy";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";

export function Hero() {
  const scrolled = useScrolled(300);
  return (
    <section className="relative isolate z-10">
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img src={DUMMY_HERO} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-black/45 to-cream" />

      <Container className="pb-28 pt-24 text-white md:pt-32">
        <Heading as="h1" variant="display" className="max-w-3xl">
          Stay like you live here, wherever you land in Abuja.
        </Heading>
        <p className="mt-6 max-w-xl text-lg text-white/80">
          Fully-furnished apartments, hand-checked by us, with clear pricing and
          instant booking.
        </p>

        <div
          className={cn(
            "mt-6 origin-top transition-all duration-500 ease-out",
            scrolled && "pointer-events-none -translate-y-6 scale-95 opacity-0",
          )}>
          <SearchBar />
        </div>
      </Container>
    </section>
  );
}
