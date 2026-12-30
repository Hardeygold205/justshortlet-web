import { Hero } from "@/components/sections/Hero";
import { Faq, Features, HostCta, HowItWorks } from "@/components/sections";
import { FeaturedStays } from "@/components/sections/FeaturedStays";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedStays />
      {/* <Features />
      <HowItWorks />
      <HostCta />
      <Faq /> */}
    </>
  );
}
