"use client";

import { Container, Heading } from "@/components/ui/Typography";
import { SearchBar } from "@/components/stays/SearchBar";
import { DUMMY_HERO } from "@/constants/dummy";

export function Hero() {
  return (
    <section className="relative isolate">
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img src={DUMMY_HERO} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-black/45 to-cream" />

      <Container className="pb-28 pt-24 text-white md:pt-32">
        <Heading as="h1" variant="display" className="max-w-3xl">
          Stay like you live here, wherever you land in Abuja.
        </Heading>
        {/* <p className="mt-8 max-w-xl text-lg text-white/80">
          Fully-furnished apartments, hand-checked by us, with clear pricing and
          instant booking.
        </p> */}

        <div className="mt-16">
          <SearchBar />
        </div>
      </Container>
    </section>
  );
}
