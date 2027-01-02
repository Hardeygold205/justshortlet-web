import { PageHeader } from "@/components/layouts/PageHeader";
import {  HostCta, HowItWorks } from "@/components/sections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "How It Works, Book a Shortlet in Abuja",
  "Search verified apartments, choose your dates and check in. See how booking a shortlet in Abuja works on JustShortlet.",
  "/how-it-works",
  "/public/assets/how-it-works-justshortlet.png"
);

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Guide"
        title="How JustShortlet works"
        text="From search to check-in in three simple steps."
      />
      <HowItWorks />
      <HostCta />
    </>
  );
}
