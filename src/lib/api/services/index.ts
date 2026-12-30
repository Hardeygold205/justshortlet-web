import { api } from "../client";
import { E } from "../endpoints";
import type {
  Amenity,
  AuthResult,
  Booking,
  Paged,
  Property,
  PropertyQuery,
  User,
  AppNotification,
} from "@/types/api";

export const authApi = {
  register: (b: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
    role: "GUEST" | "HOST";
  }) => api.post<AuthResult>(E.auth.register, b, false),
  login: (b: { email: string; password: string }) =>
    api.post<AuthResult>(E.auth.login, b, false),
  social: (provider: "google" | "apple", token: string) =>
    api.post<AuthResult>(E.auth.social, { provider, token }, false),
  logout: () => api.post<null>(E.auth.logout),
  forgotPassword: (email: string) =>
    api.post<null>(E.auth.forgot, { email }, false),
  resetPassword: (b: { email: string; code: string; newPassword: string }) =>
    api.post<null>(E.auth.reset, b, false),
  requestEmailOtp: (email: string) =>
    api.post<null>(E.auth.emailOtpRequest, { email }, false),
  verifyEmailOtp: (b: { email: string; code: string }) =>
    api.post<AuthResult>(E.auth.emailOtpVerify, b, false),
  requestPhoneOtp: (phone: string) =>
    api.post<null>(E.auth.phoneOtpRequest, { phone }, false),
  verifyPhoneOtp: (b: { phone: string; code: string }) =>
    api.post<AuthResult>(E.auth.phoneOtpVerify, b, false),
};

export const usersApi = {
  me: () => api.get<User>(E.users.me),
  update: (
    b: Partial<{
      firstName: string;
      lastName: string;
      username: string;
      dob: string;
      bio: string;
    }>,
  ) => api.patch<User>(E.users.me, b),
  uploadMedia: (type: "avatar" | "banner", file: File) => {
    const f = new FormData();
    f.append("file", file);
    return api.upload<User>(E.users.media(type), f, "PATCH");
  },
  upgradeToHost: () => api.post<Partial<AuthResult>>(E.users.upgradeToHost),
  requestVerifyEmail: (email: string) =>
    api.post<null>(E.users.verifyEmailRequest, { email }),
  verifyEmail: (b: { email: string; code: string }) =>
    api.post<null>(E.users.verifyEmail, b),
  requestVerifyPhone: (phone: string) =>
    api.post<null>(E.users.verifyPhoneRequest, { phone }),
  verifyPhone: (b: { phone: string; code: string }) =>
    api.post<null>(E.users.verifyPhone, b),
  changePassword: (b: { currentPassword: string; newPassword: string }) =>
    api.patch<null>(E.users.password, b),
  deleteAccount: () => api.delete<null>(E.users.me),
};

export const propertiesApi = {
  list: (q: PropertyQuery) =>
    api.get<Paged<"properties", Property>>(
      E.properties.list,
      q as Record<string, unknown>,
      false,
    ),
  one: (id: string) =>
    api.get<Property>(E.properties.one(id), undefined, false),
  calendar: (id: string, q: { from?: string; to?: string }) =>
    api.get<unknown>(E.properties.calendar(id), q, false),
  amenities: () => api.get<Amenity[]>(E.amenities.list, undefined, false),
  mine: async (): Promise<Property[]> => {
    const res = await api.get<Property[] | Paged<"properties", Property>>(
      E.properties.mineList,
    );
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.properties)) return res.properties;
    return [];
  },
  mineOne: (id: string) => api.get<Property>(E.properties.mineOne(id)),
  create: (b: Record<string, unknown>) =>
    api.post<Property>(E.properties.mine, b),
  update: (id: string, b: Record<string, unknown>) =>
    api.patch<Property>(E.properties.mineOne(id), b),
  remove: (id: string) => api.delete<null>(E.properties.mineOne(id)),
  submit: (id: string) => api.post<Property>(E.properties.submit(id)),
  blocks: (id: string) =>
    api.get<
      { id: string; startDate: string; endDate: string; reason?: string }[]
    >(E.properties.blocks(id)),
  block: (
    id: string,
    b: { startDate: string; endDate: string; reason?: string },
  ) => api.post<unknown>(E.properties.blocks(id), b),
  unblock: (id: string, blockId: string) =>
    api.delete<null>(E.properties.block(id, blockId)),
  attachImages: (id: string, uploadIds: string[]) =>
    api.post<Property>(E.properties.images(id), { uploadIds }),
  setCover: (id: string, imageId: string) =>
    api.patch<Property>(E.properties.cover(id, imageId)),
  deleteImage: (id: string, imageId: string) =>
    api.delete<null>(E.properties.image(id, imageId)),
};

export const bookingsApi = {
  create: (b: {
    propertyId: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    guestNote?: string;
  }) => api.post<Booking>(E.bookings.root, b),
  mine: (q?: { page?: number; status?: string }) =>
    api.get<Paged<"bookings", Booking>>(E.bookings.root, q),
  one: (id: string) => api.get<Booking>(E.bookings.one(id)),
  cancel: (id: string, reason?: string) =>
    api.post<Booking>(E.bookings.cancel(id), { reason }),
  hostList: (q?: { page?: number; status?: string; propertyId?: string }) =>
    api.get<Paged<"bookings", Booking>>(E.hostBookings.root, q),
  confirm: (id: string, note?: string) =>
    api.post<Booking>(E.hostBookings.confirm(id), { note }),
  reject: (id: string, reason: string) =>
    api.post<Booking>(E.hostBookings.reject(id), { reason }),
};

export const uploadsApi = {
  single: (category: string, file: File, folder = "general") => {
    const f = new FormData();
    f.append("file", file);
    f.append("folder", folder);
    return api.upload<{ id: string; url: string }>(
      E.uploads.single(category),
      f,
    );
  },
  multiple: (category: string, files: File[], folder = "general") => {
    const f = new FormData();
    files.forEach((x) => f.append("files", x));
    f.append("folder", folder);
    return api.upload<{ id: string; url: string }[]>(
      E.uploads.multiple(category),
      f,
    );
  },
  remove: (id: string) => api.delete<null>(E.uploads.remove, { id }),
};

export const contactApi = {
  send: (b: {
    name: string;
    email: string;
    message: string;
    website?: string;
  }) => api.post<null>(E.contact.send, b, false),
};

export const notificationsApi = {
  list: (q: { page?: number; limit?: number; unread?: boolean } = {}) =>
    api.get<Paged<"notifications", AppNotification> & { unread: number }>(
      E.notifications.list,
      q,
    ),
  unreadCount: () => api.get<{ unread: number }>(E.notifications.unreadCount),
  markRead: (id: string) =>
    api.patch<{ unread: number }>(E.notifications.read(id)),
  markAllRead: () => api.post<{ unread: number }>(E.notifications.readAll),
  pushConfig: () =>
    api.get<{ vapidPublicKey: string | null }>(E.notifications.pushConfig),
  registerDevice: (b: {
    kind: "EXPO" | "WEB";
    token: string;
    keys?: { p256dh: string; auth: string };
    platform?: "ios" | "android" | "web";
  }) => api.post<null>(E.notifications.devices, b),
  removeDevice: (token: string) =>
    api.delete<null>(E.notifications.devices, { token }),
};
