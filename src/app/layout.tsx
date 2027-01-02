import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Providers from "@/providers/Providers";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { SITE } from "@/constants/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});
const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.justshortlet.com"),

  title: {
    default: `${SITE.name} · ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Book verified, fully-furnished shortlet apartments in Abuja with transparent pricing.",

  keywords: [
    "JustShortlet",
    "Just Shortlet",
    "Shortlet",
    "Apartment",
    "Renting Apartment",
    "Estate Management",
    "Apartment Management",
    "Nigeria Apartment",
    "Abuja Apartment",
  ],

  authors: [
    {
      name: "JustShortlet",
    },
  ],

  creator: "JustShortlet",

  publisher: "JustShortlet",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Justshortlet",
    description:
      "Book verified, fully-furnished shortlet apartments in Abuja with transparent pricing.",
    url: "https://justshortlet.com",
    siteName: "Justshortlet",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/assets/home-justshortlet.png",
        width: 1200,
        height: 630,
        alt: "Justshortlet",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Noreta Farms",
    description:
      "Book verified, fully-furnished shortlet apartments in Abuja with transparent pricing.",

    images: ["/assets/stay-justshortlet.png"],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialAuthed = (await cookies()).has(SESSION_COOKIE);
  return (
    <html lang="en">
      <body
        className={`${sans.variable} ${display.variable} font-sans antialiased`}>
        <Providers initialAuthed={initialAuthed}>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
