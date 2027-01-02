import { PageHeader } from "@/components/layouts/PageHeader";
import { Features } from "@/components/sections";
import { Section, Text } from "@/components/ui/Typography";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "About Us",
  "JustShortlet makes renting in Abuja safe and transparent, with verified hosts, verified homes and fees shown upfront.",
  "/about",
  "/assets/about-justshortlet.png",
);

export default function About() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Short stays, done properly."
        text="JustShortlet exists to make renting a shortlet in Abuja safe, transparent and easy."
      />
      <Features />
      <Section>
        <div className="max-w-full flex flex-col justify-center items-center text-center">
          <div className="max-w-2xl space-y-4 ">
            <Text>
              We verify every host and every property before it goes live, show
              every fee upfront and keep real people on hand when you need help.
            </Text>
            <Text>
              Whether you are in town for a weekend or a month, you get a clean,
              fully-furnished home you can trust.
            </Text>
          </div>
        </div>
      </Section>
    </>
  );
}
