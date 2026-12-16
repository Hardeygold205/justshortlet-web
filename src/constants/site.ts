import { ROUTES } from "./routes";

export const SITE = {
  name: "JustShortlet",
  tagline: "Verified shortlets in Abuja",
  email: "contact@justshortlet.com",
  phone: "+234 813 855 3465",
};

export const NAV_LINKS = [
  { label: "Stays", href: ROUTES.stays },
  { label: "How it works", href: ROUTES.howItWorks },
  { label: "About", href: ROUTES.about },
  { label: "FAQ", href: ROUTES.faq },
];

export type FooterLink = {
  label: string;
  href: string;
  hideForHost?: boolean;
  hideForGuest?: boolean;
};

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
      { label: "My listings", href: ROUTES.hostListings, hideForGuest: true },
      { label: "Host bookings", href: ROUTES.hostBookings, hideForGuest: true },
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

export const HOST_STEPS = [
  {
    title: "Upgrade to host",
    text: "Click the host button to activate your host account and unlock listing tools.",
  },
  {
    title: "List your property",
    text: "Add Abuja neighborhood details, nightly rates, amenities, and high-res photos.",
  },
  {
    title: "Submit & host",
    text: "Submit for review, get published, and manage bookings and guest check-ins.",
  },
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

export type AreaZone =
  | "Phase 1"
  | "Phase 2"
  | "Phase 3"
  | "Suburb"
  | "Satellite town";

export interface Area {
  name: string;
  zone: AreaZone;
  lat: number;
  lng: number;
  popular?: boolean;
  aliases?: string[];
}

export const ABUJA_AREAS: Area[] = [
  {
    name: "Central Area",
    zone: "Phase 1",
    lat: 9.0579,
    lng: 7.489,
    popular: true,
    aliases: ["CBD", "Central Business District"],
  },
  {
    name: "Garki",
    zone: "Phase 1",
    lat: 9.038,
    lng: 7.489,
    popular: true,
    aliases: ["Garki 2", "Area 1", "Area 11"],
  },
  {
    name: "Wuse",
    zone: "Phase 1",
    lat: 9.065,
    lng: 7.472,
    aliases: ["Wuse Zone"],
  },
  { name: "Wuse 2", zone: "Phase 1", lat: 9.0765, lng: 7.476, popular: true },
  { name: "Maitama", zone: "Phase 1", lat: 9.083, lng: 7.495, popular: true },
  { name: "Asokoro", zone: "Phase 1", lat: 9.04, lng: 7.525, popular: true },

  // Phase 2
  {
    name: "Jabi",
    zone: "Phase 2",
    lat: 9.07,
    lng: 7.424,
    popular: true,
    aliases: ["Jabi Lake"],
  },
  { name: "Utako", zone: "Phase 2", lat: 9.067, lng: 7.44 },
  { name: "Wuye", zone: "Phase 2", lat: 9.062, lng: 7.444 },
  { name: "Mabushi", zone: "Phase 2", lat: 9.078, lng: 7.454 },
  { name: "Jahi", zone: "Phase 2", lat: 9.099, lng: 7.443 },
  { name: "Kado", zone: "Phase 2", lat: 9.099, lng: 7.433 },
  {
    name: "Katampe",
    zone: "Phase 2",
    lat: 9.115,
    lng: 7.468,
    aliases: ["Katampe Extension"],
  },
  { name: "Life Camp", zone: "Phase 2", lat: 9.097, lng: 7.4 },

  // Phase 3
  { name: "Guzape", zone: "Phase 3", lat: 9.023, lng: 7.512 },
  { name: "Gudu", zone: "Phase 3", lat: 9.017, lng: 7.47 },
  { name: "Apo", zone: "Phase 3", lat: 9.0, lng: 7.495 },
  { name: "Lokogoma", zone: "Phase 3", lat: 8.975, lng: 7.45 },

  // Suburbs
  { name: "Gwarinpa", zone: "Suburb", lat: 9.11, lng: 7.405, popular: true },
  { name: "Dawaki", zone: "Suburb", lat: 9.098, lng: 7.365 },
  { name: "Kubwa", zone: "Suburb", lat: 9.15, lng: 7.34 },
  {
    name: "Lugbe",
    zone: "Suburb",
    lat: 8.965,
    lng: 7.39,
    aliases: ["Airport Road"],
  },

  // Satellite towns
  { name: "Nyanya", zone: "Satellite town", lat: 9.04, lng: 7.574 },
  { name: "Karu", zone: "Satellite town", lat: 9.0, lng: 7.59 },
  { name: "Bwari", zone: "Satellite town", lat: 9.278, lng: 7.379 },
  { name: "Kuje", zone: "Satellite town", lat: 8.88, lng: 7.233 },
  { name: "Gwagwalada", zone: "Satellite town", lat: 8.942, lng: 7.083 },
];

export const AREAS = ABUJA_AREAS.map((a) => a.name);
