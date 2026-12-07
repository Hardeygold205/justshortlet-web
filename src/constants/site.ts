import { ROUTES } from "./routes";

export type FooterLink = { label: string; href: string; hideForHost?: boolean };

export const SITE = {
  name: "JustShortlet",
  tagline: "Verified shortlets in Abuja",
  email: "hello@justshortlet.com",
  phone: "+234 800 000 0000",
};

export const NAV_LINKS = [
  { label: "Stays", href: ROUTES.stays },
  { label: "How it works", href: ROUTES.howItWorks },
  { label: "About", href: ROUTES.about },
  { label: "FAQ", href: ROUTES.faq },
];

export const FOOTER_LINKS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "All stays", href: ROUTES.stays },
      { label: "How it works", href: ROUTES.howItWorks },
      { label: "My bookings", href: ROUTES.bookings },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "Become a host", href: ROUTES.becomeHost, hideForHost: true },
      { label: "My listings", href: ROUTES.hostListings },
      { label: "Host bookings", href: ROUTES.hostBookings },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: ROUTES.about },
      { label: "Contact", href: ROUTES.contact },
      { label: "FAQ", href: ROUTES.faq },
    ],
  },
];

export const AREAS = [
  "Maitama",
  "Wuse 2",
  "Asokoro",
  "Jabi",
  "Gwarinpa",
  "Central Area",
];

export const STATS = [
  { value: "500+", label: "Verified apartments" },
  { value: "12k+", label: "Happy guests" },
  { value: "4.8", label: "Average rating" },
  { value: "24/7", label: "Guest support" },
];

export const FEATURES = [
  {
    icon: "ShieldCheck",
    title: "Verified hosts & homes",
    text: "Every host and property is checked before it goes live.",
  },
  {
    icon: "BadgeCheck",
    title: "Transparent pricing",
    text: "Nightly rate, cleaning and service fees shown upfront.",
  },
  {
    icon: "Zap",
    title: "Instant booking",
    text: "Book instantly or send a request, your choice per stay.",
  },
  {
    icon: "Headset",
    title: "Support that answers",
    text: "Real people before, during and after your stay.",
  },
] as const;

export const STEPS = [
  { title: "Search", text: "Pick your area, dates and number of guests." },
  { title: "Book", text: "Reserve instantly or send a request to the host." },
  { title: "Stay", text: "Check in to a verified, fully-furnished apartment." },
];

interface FaqItem {
  q: string;
  a: string;
}

export const FAQS: FaqItem[] = [
  {
    q: "How do you verify apartments before they are listed?",
    a: "Every property undergoes an in-person inspection by our local team before going live. We confirm the physical address, ownership or host authorization, actual room layout, backup power setup, and security standards—so the apartment you book matches the photos and description with zero surprises.",
  },
  {
    q: "Are there any hidden fees beyond the nightly rate?",
    a: "No. You see the complete breakdown—including nightly rate, cleaning fee, and any refundable caution deposit—before you pay. There are no surprise charges at check-in, and your receipt reflects the exact amount paid on the platform.",
  },
  {
    q: "How do check-in and key handover work?",
    a: "Once your booking is confirmed, you receive direct check-in instructions, exact location details, and your host’s verified contact inside your trip dashboard. Depending on the apartment, you will either use a smart lock access code or meet an on-site concierge at your scheduled arrival time.",
  },
  {
    q: "Do listed apartments have 24/7 power and reliable Wi-Fi?",
    a: "Each listing clearly states its exact power configuration—such as inverter/solar backup, estate generator schedules, or 24-hour guaranteed power—alongside verified internet availability. You can filter specifically for 24/7 power and high-speed Wi-Fi when searching.",
  },
  {
    q: "How do refundable caution deposits work?",
    a: "When an apartment requires a caution deposit, it is held securely and returned automatically within 24 to 48 hours after checkout once the host confirms there is no property damage or breach of house rules.",
  },
  {
    q: "What is your cancellation and refund policy?",
    a: "Each apartment displays its cancellation tier upfront—Flexible, Moderate, or Strict—right on the listing page. Canceling within the free cancellation window gives you a full refund back to your original payment method, and if a host ever cancels on you, we either relocate you to a comparable verified stay or issue an immediate 100% refund.",
  },
  {
    q: "Can I extend my stay or book for several weeks?",
    a: "Yes. If the dates after your checkout are still open, you can request an extension directly from your booking page in a few clicks. Many hosts also offer automatic weekly and monthly discounts for extended stays.",
  },
  {
    q: "How can I list my apartment as a host?",
    a: "Create an account, switch to Host mode, and submit your apartment details along with photos and preferred pricing. Our onboarding team reviews your submission, schedules a quick verification visit, and helps you go live to verified guests.",
  },
];
