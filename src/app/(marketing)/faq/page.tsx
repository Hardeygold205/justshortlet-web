import { PageHeader } from "@/components/layouts/PageHeader";
import { Faq } from "@/components/sections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "Shortlet Booking FAQs",
  "Answers to common questions about booking and hosting shortlet apartments in Abuja on JustShortlet.",
  "/faq",
  "/assets/faqs-justhortlet.png",
);

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Help" title="Frequently asked questions" />
      <Faq />
    </>
  );
}
