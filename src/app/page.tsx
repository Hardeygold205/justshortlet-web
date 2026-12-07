import { Hero } from "@/components/sections/Hero";
import {
  Faq,
  Features,
  FeaturedStays,
  HostCta,
  HowItWorks,
} from "@/components/sections";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedStays />
      <Features />
      <HowItWorks />
      <HostCta />
      <Faq />
    </>
  );
}
