export const ROUTES = {
  home: "/",
  stays: "/stays",
  stay: (id: string) => `/stays/${id}`,
  howItWorks: "/how-it-works",
  about: "/about",
  faq: "/faq",
  contact: "/contact",
  signin: "/signin",
  signup: "/signup",
  otp: "/otp",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  profile: "/profile",
  bookings: "/bookings",
  hostListings: "/host/listings",
  hostBookings: "/host/bookings",
  becomeHost: "/become-a-host",
} as const;

export const AUTH_PATHS = [
  "/signin",
  "/signup",
  "/forgot-password",
  "/otp",
  "/reset-password",
];
