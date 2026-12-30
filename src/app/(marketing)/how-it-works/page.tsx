import type { Metadata } from "next";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Features, HostCta, HowItWorks } from "@/components/sections";
export const metadata: Metadata = { title: "How it works" };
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
