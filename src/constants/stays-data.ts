import type { Amenity, Property } from "@/types/api";
import { AREAS } from "@/constants/site";
import { generateDummyProperties } from "./dummy-stays";
export interface GuestSelection {
  adults: number;
  children: number;
  infants: number;
}

export interface SearchState {
  city: string;
  checkIn: string;
  checkOut: string;
  dateMode: "dates" | "flexible";
  flexLength: "weekend" | "week" | "month";
  flexMonth: string;
  guests: GuestSelection;
  amenities: string[];
  maxPrice?: number;
}

export interface PropertyWithGeo extends Property {
  lat: number;
  lng: number;
  rating?: number;
  tag?: string;
  blockedRanges?: { startDate: string; endDate: string }[];
}

export const ALL_AMENITIES: Amenity[] = [
  {
    id: "am-wifi",
    name: "WiFi",
    slug: "wifi",
    category: "Basic",
    icon: "wifi",
  },
  {
    id: "am-tv",
    name: "Smart TV",
    slug: "smart-tv",
    category: "Entertainment",
    icon: "tv",
  },
  {
    id: "am-ps5",
    name: "PlayStation 5",
    slug: "ps5",
    category: "Entertainment",
    icon: "gamepad",
  },
  {
    id: "am-netflix",
    name: "Netflix",
    slug: "netflix",
    category: "Entertainment",
    icon: "film",
  },
  {
    id: "am-ac",
    name: "Air Conditioning",
    slug: "ac",
    category: "Basic",
    icon: "wind",
  },
  {
    id: "am-kitchen",
    name: "Kitchen",
    slug: "kitchen",
    category: "Kitchen",
    icon: "utensils",
  },
  {
    id: "am-generator",
    name: "Generator/Backup Power",
    slug: "generator",
    category: "Safety",
    icon: "zap",
  },
  {
    id: "am-pool",
    name: "Pool",
    slug: "pool",
    category: "Outdoor",
    icon: "waves",
  },
  {
    id: "am-parking",
    name: "Parking",
    slug: "parking",
    category: "Basic",
    icon: "car",
  },
  {
    id: "am-washer",
    name: "Washing Machine",
    slug: "washer",
    category: "Kitchen",
    icon: "shirt",
  },
];

export const AREA_SUGGESTIONS = AREAS.map((area, idx) => ({
  name: area,
  subtitle: `${area}, Abuja · Verified shortlets`,
  lat: 9.0579 + ((idx % 3) - 1) * 0.025,
  lng: 7.4951 + (Math.floor(idx / 3) - 0.5) * 0.03,
}));

const uImg = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const HAND_DUMMY: PropertyWithGeo[] = [
  {
    id: "d1",
    title: "Skyline 2-Bed Penthouse",
    description:
      "Sunlit penthouse in Maitama with panoramic city views, uninterrupted inverter + estate power, fiber Wi-Fi, and 24-hour manned security.",
    type: "PENTHOUSE",
    status: "PUBLISHED",
    address: "14 Mississippi Street",
    city: "Maitama",
    state: "Abuja",
    bedrooms: 2,
    bathrooms: 2,
    beds: 2,
    maxGuests: 4,
    pricePerNight: 150000,
    cleaningFee: 25000,
    minNights: 2,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    instantBooking: true,
    houseRules: [
      "No smoking indoors",
      "No parties or events",
      "Quiet hours after 10 PM",
    ],
    cancellationPolicy: "MODERATE",
    lat: 9.082,
    lng: 7.498,
    rating: 4.9,
    tag: "Guest favourite",
    blockedRanges: [{ startDate: "2026-12-20", endDate: "2026-12-24" }],
    images: [
      {
        id: "i1",
        isCover: true,
        upload: { url: uImg("photo-1522708323590-d24dbb6b0267") },
      },
      { id: "i2", upload: { url: uImg("photo-1502672260266-1c1ef2d93688") } },
      { id: "i3", upload: { url: uImg("photo-1560448204-e02f11c3d0e2") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[2] },
      { amenity: ALL_AMENITIES[4] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[6] },
    ],
    host: { id: "h1", profile: { firstName: "Amina", lastName: "Danladi" } },
  },
  {
    id: "d2",
    title: "Cozy Studio Retreat",
    description:
      "Thoughtfully styled studio in Wuse 2 ideal for business travelers and solo stays, steps from cafés and shopping.",
    type: "STUDIO",
    status: "PUBLISHED",
    address: "8 Aminu Kano Crescent",
    city: "Wuse 2",
    state: "Abuja",
    bedrooms: 1,
    bathrooms: 1,
    beds: 1,
    maxGuests: 2,
    pricePerNight: 65000,
    cleaningFee: 15000,
    minNights: 1,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    instantBooking: true,
    houseRules: ["No smoking", "Registered guests only"],
    cancellationPolicy: "FLEXIBLE",
    lat: 9.0765,
    lng: 7.476,
    rating: 4.7,
    tag: "Instant book",
    blockedRanges: [{ startDate: "2026-12-14", endDate: "2026-12-16" }],
    images: [
      {
        id: "i4",
        isCover: true,
        upload: { url: uImg("photo-1560448204-e02f11c3d0e2") },
      },
      { id: "i5", upload: { url: uImg("photo-1493809842364-78817add7ffb") } },
      { id: "i6", upload: { url: uImg("photo-1484154218962-a197022b5858") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[6] },
      { amenity: ALL_AMENITIES[7] },
    ],
    host: { id: "h2", profile: { firstName: "Tunde", lastName: "Balogun" } },
  },
  {
    id: "d3",
    title: "Modern 3-Bed Residence",
    description:
      "Spacious family residence in serene Asokoro featuring a private lounge, gym access, full kitchen, and reliable power.",
    type: "APARTMENT",
    status: "PUBLISHED",
    address: "22 Yakubu Gowon Crescent",
    city: "Asokoro",
    state: "Abuja",
    bedrooms: 3,
    bathrooms: 3,
    beds: 3,
    maxGuests: 6,
    pricePerNight: 220000,
    cleaningFee: 35000,
    minNights: 2,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    instantBooking: false,
    houseRules: ["No smoking indoors", "No loud events"],
    cancellationPolicy: "STRICT",
    lat: 9.039,
    lng: 7.521,
    rating: 4.8,
    tag: "Verified",
    blockedRanges: [{ startDate: "2026-12-26", endDate: "2026-12-31" }],
    images: [
      {
        id: "i7",
        isCover: true,
        upload: { url: uImg("photo-1505691938895-1758d7feb511") },
      },
      { id: "i8", upload: { url: uImg("photo-1522708323590-d24dbb6b0267") } },
      { id: "i9", upload: { url: uImg("photo-1536376072261-38c75010e6c9") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[2] },
      { amenity: ALL_AMENITIES[3] },
      { amenity: ALL_AMENITIES[4] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[6] },
      { amenity: ALL_AMENITIES[7] },
      { amenity: ALL_AMENITIES[8] },
    ],
    host: { id: "h3", profile: { firstName: "Chidinma", lastName: "Okafor" } },
  },
  {
    id: "d4",
    title: "Garden View 1-Bed",
    description:
      "Calm 1-bedroom apartment in Jabi with balcony garden views, fast Wi-Fi, and easy access to Jabi Lake.",
    type: "APARTMENT",
    status: "PUBLISHED",
    address: "5 Bala Sokoto Way",
    city: "Jabi",
    state: "Abuja",
    bedrooms: 1,
    bathrooms: 1,
    beds: 1,
    maxGuests: 3,
    pricePerNight: 85000,
    cleaningFee: 15000,
    minNights: 1,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    instantBooking: true,
    houseRules: ["No smoking", "Pets on request"],
    cancellationPolicy: "FLEXIBLE",
    lat: 9.071,
    lng: 7.429,
    rating: 4.6,
    images: [
      {
        id: "i10",
        isCover: true,
        upload: { url: uImg("photo-1493809842364-78817add7ffb") },
      },
      { id: "i11", upload: { url: uImg("photo-1560448204-e02f11c3d0e2") } },
      { id: "i12", upload: { url: uImg("photo-1502672260266-1c1ef2d93688") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[4] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[7] },
      { amenity: ALL_AMENITIES[9] },
    ],
    host: { id: "h4", profile: { firstName: "Sadiq", lastName: "Musa" } },
  },
  {
    id: "d5",
    title: "Executive 2-Bed Suite",
    description:
      "Clean, modern 2-bedroom suite in Gwarinpa with dedicated workspace, inverter backup, and parking.",
    type: "APARTMENT",
    status: "PUBLISHED",
    address: "19 3rd Avenue",
    city: "Gwarinpa",
    state: "Abuja",
    bedrooms: 2,
    bathrooms: 2,
    beds: 2,
    maxGuests: 4,
    pricePerNight: 110000,
    cleaningFee: 20000,
    minNights: 2,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    instantBooking: true,
    houseRules: ["No smoking indoors", "No parties"],
    cancellationPolicy: "MODERATE",
    lat: 9.115,
    lng: 7.407,
    rating: 4.8,
    images: [
      {
        id: "i13",
        isCover: true,
        upload: { url: uImg("photo-1484154218962-a197022b5858") },
      },
      { id: "i14", upload: { url: uImg("photo-1505691938895-1758d7feb511") } },
      { id: "i15", upload: { url: uImg("photo-1536376072261-38c75010e6c9") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[4] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[6] },
      { amenity: ALL_AMENITIES[7] },
      { amenity: ALL_AMENITIES[8] },
    ],
    host: { id: "h5", profile: { firstName: "Zainab", lastName: "Abubakar" } },
  },
  {
    id: "d6",
    title: "Designer Loft Apartment",
    description:
      "Central Area loft with double-height windows, smart TV, fast internet, and quick access to government & business districts.",
    type: "LOFT",
    status: "PUBLISHED",
    address: "3 Constitution Avenue",
    city: "Central Area",
    state: "Abuja",
    bedrooms: 2,
    bathrooms: 1,
    beds: 2,
    maxGuests: 4,
    pricePerNight: 130000,
    cleaningFee: 20000,
    minNights: 1,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    instantBooking: true,
    houseRules: ["No smoking", "No events"],
    cancellationPolicy: "MODERATE",
    lat: 9.0579,
    lng: 7.4951,
    rating: 4.9,
    tag: "New",
    images: [
      {
        id: "i16",
        isCover: true,
        upload: { url: uImg("photo-1536376072261-38c75010e6c9") },
      },
      { id: "i17", upload: { url: uImg("photo-1522708323590-d24dbb6b0267") } },
      { id: "i18", upload: { url: uImg("photo-1493809842364-78817add7ffb") } },
    ],
    amenities: [
      { amenity: ALL_AMENITIES[0] },
      { amenity: ALL_AMENITIES[1] },
      { amenity: ALL_AMENITIES[3] },
      { amenity: ALL_AMENITIES[5] },
      { amenity: ALL_AMENITIES[6] },
      { amenity: ALL_AMENITIES[9] },
    ],
    host: { id: "h6", profile: { firstName: "Emeka", lastName: "Nwosu" } },
  },
];

export const DUMMY_PROPERTIES: PropertyWithGeo[] = [
  ...HAND_DUMMY,
  ...generateDummyProperties(HAND_DUMMY, ALL_AMENITIES),
];

export function resolveProperties(
  realProperties?: Property[],
): PropertyWithGeo[] {
  if (realProperties && realProperties.length > 0) {
    return realProperties.map((p, i) => {
      const areaMatch = AREA_SUGGESTIONS.find(
        (a) => a.name.toLowerCase() === (p.city ?? "").toLowerCase(),
      );
      const lat =
        p.latitude != null && !Number.isNaN(Number(p.latitude))
          ? Number(p.latitude)
          : areaMatch
            ? areaMatch.lat + ((i % 3) - 1) * 0.004
            : 9.0579 + i * 0.005;
      const lng =
        p.longitude != null && !Number.isNaN(Number(p.longitude))
          ? Number(p.longitude)
          : areaMatch
            ? areaMatch.lng + ((i % 2) - 0.5) * 0.004
            : 7.4951 + i * 0.005;

      return {
        ...p,
        lat,
        lng,
      };
    });
  }
  return DUMMY_PROPERTIES;
}

export function isRangeAvailable(
  checkIn?: string,
  checkOut?: string,
  blockedRanges?: { startDate: string; endDate: string }[],
) {
  if (!checkIn || !checkOut) return { available: true, reason: "" };
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return { available: false, reason: "Check-out must be after check-in." };
  }
  const hasConflict = (blockedRanges ?? []).some((b) => {
    const bStart = new Date(b.startDate).getTime();
    const bEnd = new Date(b.endDate).getTime();
    return start < bEnd && end > bStart;
  });
  if (hasConflict) {
    return {
      available: false,
      reason: "Some selected dates are already booked or unavailable.",
    };
  }
  return { available: true, reason: "Dates are available!" };
}
