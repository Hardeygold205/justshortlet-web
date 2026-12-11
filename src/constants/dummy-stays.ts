import { ABUJA_AREAS } from "@/constants/site";
import type { Amenity } from "@/types/api";
import type { PropertyWithGeo } from "@/constants/stays-data";

/**
 * Fills in demo listings so EVERY area in ABUJA_AREAS has at least one stay on the map,
 * and the popular areas have enough for a full home-page row.
 * Real properties replace these automatically (resolveProperties) once they exist.
 */
const PHOTOS = [
  "photo-1522708323590-d24dbb6b0267",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1560448204-e02f11c3d0e2",
  "photo-1493809842364-78817add7ffb",
  "photo-1484154218962-a197022b5858",
  "photo-1505691938895-1758d7feb511",
  "photo-1536376072261-38c75010e6c9",
  "photo-1554995207-c18c203602cb",
  "photo-1556909114-f6e7ad7d3136",
  "photo-1540518614846-7eded433c457",
  "photo-1586023492125-27b2c045efd7",
  "photo-1512917774080-9991f1c4c750",
];
const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const TYPES = [
  "APARTMENT",
  "STUDIO",
  "PENTHOUSE",
  "HOUSE",
  "DUPLEX",
  "VILLA",
] as const;

const NAMES = [
  "Skyline Suite",
  "Garden Retreat",
  "Urban Loft",
  "Executive Residence",
  "Cozy Nest",
  "Designer Studio",
  "Family Haven",
  "Serene Apartment",
  "Modern Pad",
  "Heritage Flat",
];
const HOSTS: [string, string][] = [
  ["Amina", "Danladi"],
  ["Tunde", "Balogun"],
  ["Chidinma", "Okafor"],
  ["Sadiq", "Musa"],
  ["Zainab", "Abubakar"],
  ["Emeka", "Nwosu"],
  ["Ngozi", "Eze"],
  ["Ibrahim", "Lawal"],
];
const POLICIES = ["FLEXIBLE", "MODERATE", "STRICT"];
const PER_POPULAR_AREA = 6;

export function generateDummyProperties(
  handMade: PropertyWithGeo[],
  amenities: Amenity[],
): PropertyWithGeo[] {
  const out: PropertyWithGeo[] = [];
  let n = 0;
  for (const area of ABUJA_AREAS) {
    const have = handMade.filter((p) => p.city === area.name).length;
    const want = (area.popular ? PER_POPULAR_AREA : 1) - have;
    for (let k = 0; k < want; k++, n++) {
      const type = TYPES[n % TYPES.length];
      const bedrooms = type === "STUDIO" ? 1 : 1 + (n % 3);
      const base = area.popular ? 90_000 : 45_000;
      const price = base + ((n * 37) % 9) * 12_000;
      const [firstName, lastName] = HOSTS[n % HOSTS.length];
      const jitter = (((n * 13) % 11) - 5) * 0.0012;
      const day = 1 + (n % 20);
      out.push({
        id: `d${100 + n}`,
        title: `${NAMES[n % NAMES.length]} · ${area.name}`,
        description: `Verified ${bedrooms}-bedroom ${type.toLowerCase()} in ${area.name}, fully furnished with fast Wi-Fi, reliable power and secure access.`,
        type,
        status: "PUBLISHED",
        address: `${10 + n} ${area.name} Close`,
        city: area.name,
        state: "Abuja",
        bedrooms,
        bathrooms: Math.max(1, bedrooms - (n % 2)),
        beds: bedrooms,
        maxGuests: bedrooms * 2,
        pricePerNight: price,
        cleaningFee: 15_000 + (n % 3) * 5_000,
        minNights: 1 + (n % 2),
        checkInTime: "14:00",
        checkOutTime: "11:00",
        instantBooking: n % 3 !== 0,
        houseRules: ["No smoking indoors", "No parties or events"],
        cancellationPolicy: POLICIES[n % POLICIES.length],
        lat: area.lat + jitter,
        lng: area.lng - jitter,
        rating: Math.round((4.5 + ((n * 7) % 5) / 10) * 10) / 10,
        tag: n % 5 === 0 ? "Guest favourite" : n % 7 === 0 ? "New" : undefined,
        blockedRanges:
          n % 4 === 0
            ? [
                {
                  startDate: `2026-12-${String(day + 2).padStart(2, "0")}`,
                  endDate: `2026-12-${String(day + 6).padStart(2, "0")}`,
                },
              ]
            : [],
        images: [0, 1, 2].map((i) => ({
          id: `gi${n}-${i}`,
          isCover: i === 0,
          upload: { url: img(PHOTOS[(n + i * 3) % PHOTOS.length]) },
        })),
        amenities: Array.from({ length: 5 + (n % 3) }, (_, i) => ({
          amenity: amenities[(n + i) % amenities.length],
        })),
        host: { id: `gh${n % HOSTS.length}`, profile: { firstName, lastName } },
      });
    }
  }
  return out;
}
