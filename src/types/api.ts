export type Role = "GUEST" | "HOST" | "ADMIN" | "SUPER_ADMIN";
export type Pagination = {
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};
export type Paged<K extends string, T> = { [P in K]: T[] } & {
  pagination: Pagination;
};

export interface Profile {
  username?: string;
  firstName?: string;
  lastName?: string;
  dob?: string | null;
  avatarUrl?: string | null;
  thumbnailUrl?: string | null;
  bannerUrl?: string | null;
  bio?: string | null;
}
export interface User {
  id: string;
  email: string | null;
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  provider: string;
  role: Role;
  status: string;
  profile?: Profile | null;
}
export interface AuthResult {
  user: { id: string; email: string | null; role: Role; provider?: string };
  accessToken: string;
  refreshToken: string;
  isNewUser?: boolean;
}

export interface Amenity {
  id: string;
  name: string;
  slug: string;
  category?: string;
  icon?: string;
}
export interface PropertyImage {
  id: string;
  isCover?: boolean;
  upload?: { url: string; thumbnailUrl?: string };
}
export interface Property {
  id: string;
  title: string;
  description?: string | null;
  type: string;
  status: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  bedrooms: number;
  bathrooms: number;
  beds: number;
  maxGuests: number;
  pricePerNight: string | number;
  cleaningFee?: string | number | null;
  minNights: number;
  checkInTime: string;
  checkOutTime: string;
  instantBooking: boolean;
  houseRules: string[];
  cancellationPolicy: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  images: PropertyImage[];
  amenities: { amenity: Amenity }[];
  host: {
    id: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      avatarUrl?: string | null;
    } | null;
  };
}
export interface Booking {
  id: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "REJECTED" | "COMPLETED";
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  subtotal: string | number;
  total: string | number;
  guestNote?: string | null;
  hostNote?: string | null;
  property: Pick<Property, "id" | "title" | "city"> & {
    images?: PropertyImage[];
  };
  user?: { email: string | null; profile?: Profile | null };
}
export interface PropertyQuery {
  page?: number;
  limit?: number;
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  bedrooms?: number;
  amenities?: string;
  checkIn?: string;
  checkOut?: string;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  data: {
    target?: "bookings" | "host-bookings" | "listings" | "profile";
    bookingId?: string;
    propertyId?: string;
  } | null;
}
