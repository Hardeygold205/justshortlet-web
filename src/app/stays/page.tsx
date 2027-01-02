import StaysPage from "@/components/stays/StaysContent";
import type { Metadata } from "next";

const title = "Shortlet Apartments in Abuja";
const description =
  "Browse verified, furnished shortlet apartments in Abuja with clear nightly prices.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stays" },
  openGraph: {
    title,
    description,
    url: "/stays",
    siteName: "JustShortlet",
    type: "website",
    images: ["/assets/home-justshortlet.png"],
  },
};

export default function Page() {
  return <StaysPage />;
}
